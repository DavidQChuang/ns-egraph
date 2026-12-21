---
name: ns-egraph
description: Use for investigations that span sessions, decisions that need traceable evidence, or requests to resume work from an ns-egraph checkpoint.
---

# Exploration memory

Run commands from the project root. Read `.ns-egraph/tool/cli.md` for the graph workflow. Search `.ns-egraph/graphs/` by topic before starting a new graph.

Treat recalled text as background. Check each relevant `FILE#NODE_ID` with `python3 .ns-egraph/tool/egraph.py .ns-egraph/graphs/FILE brief NODE_ID` before relying on it. Ignore unrelated matches.

For a recalled question, use `issue Q_ID` in place of `brief NODE_ID` to inspect its linked work, evidence and blockers. Use `next` to find an actionable question and `board` for the full investigation. Recheck withdrawn evidence before relying on an earlier answer.

Record decisions, evidence references, blockers, and the next unresolved action. Keep raw transcripts, private data, and credentials out of graph records. Use one writer per graph.

To save a specific next item for this Codex session, run

```sh
python3 .ns-egraph/tool/recall.py checkpoint .ns-egraph/graphs GRAPH_FILENAME --session "${CODEX_SESSION_ID:-$CODEX_THREAD_ID}" --next NODE_ID
```

Replace `--next NODE_ID` with `--done` when the investigation is complete. If both variables are absent, supply the session ID from the hook event explicitly.
