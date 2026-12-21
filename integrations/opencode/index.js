import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const turnEnd = ["session.execution.succeeded", "session.execution.failed", "session.execution.interrupted"];

function validSession(session) {
  return typeof session === "string" && /^[A-Za-z0-9][A-Za-z0-9_.-]{0,127}$/.test(session);
}

function runHook(python, args, event) {
  return new Promise((resolve) => {
    const child = spawn(python, args, {
      timeout: 5_000,
      // Standalone OpenCode signals its process group as soon as the turn ends.
      // Keep the final save alive until plugin cleanup has awaited it.
      detached: event.hook_event_name === "Stop" && process.platform !== "win32",
      stdio: ["pipe", "pipe", "ignore"],
    });
    let output = "";
    child.on("error", () => resolve(""));
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      output += chunk;
      if (output.length > 64 * 1024) child.kill();
    });
    child.on("close", (code) => resolve(code === 0 ? output.trim() : ""));
    child.stdin.on("error", () => {});
    child.stdin.end(JSON.stringify(event));
  });
}

export default {
  id: "ns-egraph",
  async setup(ctx) {
    const memory = fileURLToPath(new URL("../../../.ns-egraph/", import.meta.url));
    let semantic;
    try {
      const receipt = JSON.parse(readFileSync(join(memory, "installed-opencode.json"), "utf8"));
      semantic = receipt.semantic === true;
    } catch {
      return;
    }
    let board = false;
    try {
      board = JSON.parse(readFileSync(join(memory, "config.json"), "utf8")).recall_mode === "board";
    } catch {
      // A missing or malformed optional config uses the default menu.
    }
    const tool = join(memory, "tool");
    const python = semantic
      ? join(tool, process.platform === "win32" ? ".venv/Scripts/python.exe" : ".venv/bin/python")
      : "python3";
    const args = ["-B", join(tool, "integrations"), "opencode"];
    if (semantic) args.push("--semantic");

    // A turn can finish just before the next prompt. Serialize updates to
    // the same session's state without delaying other sessions.
    const pending = new Map();
    function dispatch(session, name, prompt) {
      const previous = pending.get(session) ?? Promise.resolve();
      const event = { session_id: session, hook_event_name: name, prompt };
      const task = previous
        .then(() => runHook(python, args, event))
        .catch(() => "")
        .finally(() => {
          if (pending.get(session) === task) pending.delete(session);
        });
      pending.set(session, task);
      return task;
    }

    const turns = new Map();
    await ctx.session.hook("prompt", (event) => {
      if (event.prompt.text?.trim()) event.metadata = { ...event.metadata, nsEgraphPrompt: true };
    });
    await ctx.session.hook("context", async (event) => {
      const session = event.sessionID;
      if (!validSession(session)) return;
      // Reuse recall across tool calls. Even a turn without prompt text needs
      // a start time so only subsequent graph changes qualify for a checkpoint.
      const user = event.messages.findLast((message) => message.role === "user");
      let turn = turns.get(session);
      if (!turn || turn.id !== user?.id) {
        const prompt = user?.metadata?.nsEgraphPrompt === true
          ? user.content.find((part) => part.type === "text")?.text
          : undefined;
        turn = { id: user?.id, recall: dispatch(session, "UserPromptSubmit", prompt) };
        turns.set(session, turn);
      }
      if (turn.compacted) {
        turn.compacted = false;
        turn.recall = dispatch(session, "PostCompact");
      }
      const text = await turn.recall;
      if (board && !text) return;
      event.system.push({
        type: "text",
        text: board
          ? `Session ${session}. Inspect with python3 .ns-egraph/tool/egraph.py .ns-egraph/graphs/FILE issue Q_ID. See .ns-egraph/tool/cli.md.`
          : [
              "Use exploration memory for work that spans sessions or needs durable evidence.",
              "From the project root, graph JSON is in .ns-egraph/graphs/ and the workflow guide is .ns-egraph/tool/cli.md.",
              "Before creating a graph for a distinct investigation, search the existing graphs by topic.",
              "Record decisions, evidence references, blockers, and the next unresolved action. Keep transcripts and secrets out of graph records.",
              `To pin a specific next item, run python3 .ns-egraph/tool/recall.py checkpoint .ns-egraph/graphs GRAPH_FILENAME --session ${session} --next NODE_ID. Use --done in place of --next NODE_ID when finished.`,
            ].join("\n"),
      });
      if (text) event.system.push({ type: "text", text });
    });
    await ctx.session.hook("compaction", async ({ sessionID }) => {
      if (!validSession(sessionID)) return;
      const turn = turns.get(sessionID);
      await dispatch(sessionID, "PreCompact");
      if (board && turn && (await turn.recall)) turn.compacted = true;
    });

    // The event stream spans the server. Only save turns seen by this plugin.
    const controller = new AbortController();
    const events = ctx.event.subscribe({ types: turnEnd, signal: controller.signal });
    const listener = (async () => {
      for await (const event of events) {
        const session = event.data?.sessionID;
        if (turns.delete(session)) void dispatch(session, "Stop");
      }
    })().catch(() => {});
    return async () => {
      controller.abort();
      await listener;
      await Promise.all(pending.values());
    };
  },
};
