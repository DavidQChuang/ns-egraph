import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

function recall(python, args, session, prompt) {
  return new Promise((resolve) => {
    const child = execFile(python, args, { timeout: 5_000, maxBuffer: 64 * 1024 }, (error, stdout) => {
      resolve(error ? "" : stdout.trim());
    });
    child.stdin.on("error", () => {});
    child.stdin.end(JSON.stringify({ session_id: session, prompt }));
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
    const tool = join(memory, "tool");
    const python = semantic
      ? join(tool, process.platform === "win32" ? ".venv/Scripts/python.exe" : ".venv/bin/python")
      : "python3";
    const args = ["-B", join(tool, "integrations"), "opencode"];
    if (semantic) args.push("--semantic");

    const recent = new Map();
    await ctx.session.hook("prompt", (event) => {
      if (event.prompt.text?.trim()) event.metadata = { ...event.metadata, nsEgraphPrompt: true };
    });
    await ctx.session.hook("context", async (event) => {
      const session = event.sessionID;
      if (!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,127}$/.test(session)) return;
      event.system.push({
        type: "text",
        text: [
          "Use exploration memory for work that spans sessions or needs durable evidence.",
          "From the project root, graph JSON is in .ns-egraph/graphs/ and the workflow guide is .ns-egraph/tool/cli.md.",
          "Before creating a graph for a distinct investigation, search the existing graphs by topic.",
          "Record decisions, evidence references, blockers, and the next unresolved action. Keep transcripts and secrets out of graph records.",
          `After a material change, run python3 .ns-egraph/tool/recall.py checkpoint .ns-egraph/graphs GRAPH_FILENAME --session ${session} --next NODE_ID. Use --done in place of --next NODE_ID when finished.`,
        ].join("\n"),
      });

      const user = event.messages.findLast((message) => message.role === "user");
      if (user?.metadata?.nsEgraphPrompt !== true) return;
      const prompt = user.content.find((part) => part.type === "text")?.text;
      if (!prompt?.trim()) return;

      // Reuse the same recall across tool-driven model calls for this prompt.
      const key = `${session}/${user.id}`;
      if (!recent.has(key)) {
        recent.set(key, recall(python, args, session, prompt));
        if (recent.size > 64) recent.delete(recent.keys().next().value);
      }
      const text = await recent.get(key);
      if (text) event.system.push({ type: "text", text });
    });
  },
};
