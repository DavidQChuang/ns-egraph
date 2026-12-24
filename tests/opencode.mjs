// Run the installed plugin against an in-memory OpenCode 2 event stream.
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { PassThrough } from "node:stream";
import { setImmediate } from "node:timers/promises";
import { pathToFileURL } from "node:url";

const { default: plugin } = await import(pathToFileURL(resolve(".opencode/plugins/ns-egraph/index.js")));
const hooks = {};
const events = new PassThrough({ objectMode: true });
let subscribed;
const cleanup = await plugin.setup({
  session: { hook: (name, handler) => { hooks[name] = handler; } },
  event: {
    subscribe({ types, signal }) {
      subscribed = types;
      signal.addEventListener("abort", () => events.end());
      return events;
    },
  },
});

async function context(sessionID, id, text) {
  const draft = { sessionID, prompt: { text } };
  await hooks.prompt(draft);
  const user = { id, role: "user", metadata: draft.metadata, content: [{ type: "text", text }] };
  const event = { sessionID, messages: [user], system: [] };
  await hooks.context(event);
  if (sessionID === "board") {
    if (event.system.length) assert.ok(event.system[0].text.length < 200);
    else assert.equal(text, "Fix typo");
  }
  return event.system[1]?.text ?? "";
}

async function end(sessionID, outcome) {
  const type = `session.execution.${outcome}`;
  assert.ok(subscribed.includes(type));
  events.write({ type, data: { sessionID } });
  // Deliver the event without waiting for its Python process to finish.
  await setImmediate();
}

const prompt = "Do seedlings recover after watering?";
const first = await context("completed", "m1", prompt);
assert.match(first, /greenhouse.json#q-11/);
assert.equal(await context("completed", "m1", prompt), first);
assert.equal(await context("completed", "m2", "continue"), "");
await end("foreign", "succeeded");
await end("completed", "succeeded");
assert.match(await context("completed", "m3", "continue"), /greenhouse.json#q-11/);

await context("compact", "m1", prompt);
await hooks.compaction({ sessionID: "compact" });
assert.match(await context("compact", "m2", "resume"), /greenhouse.json#q-11/);

await context("failed", "m1", prompt);
await context("interrupted", "m1", prompt);
await end("failed", "failed");
await end("interrupted", "interrupted");
await cleanup();
assert.ok(events.writableEnded);

// In board mode a miss should add no system prompt, even on later tool calls.
const { writeFileSync } = await import("node:fs");
writeFileSync(".ns-egraph/config.json", '{"recall_mode":"board"}');
const second = await plugin.setup({
  session: { hook: (name, handler) => { hooks[name] = handler; } },
  event: { subscribe: () => [] },
});
const noise = { sessionID: "quiet", messages: [], system: [] };
await hooks.context(noise);
assert.deepEqual(noise.system, []);
const matched = await context("board", "b1", "greenhouse.json#q-11");
assert.match(matched, /greenhouse.json#q-11/);
await hooks.compaction({ sessionID: "board" });
assert.match(await context("board", "b1", "greenhouse.json#q-11"), /Board/);
assert.equal(await context("board", "b2", "Fix typo"), "");
await second();
