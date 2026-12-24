# Does issue recall help an agent choose what to do?

We compared the default menu and checkpoint hooks with opt-in board recall. Two
GPT-6 Luna subagents each received 24 independent decisions, one version of
each case per agent. Each agent saw both modes in a shuffled order. They could
read only their assigned packet. The packets contained the task, choices and
actual hook output, with no answer key, mode labels or access to the graph.

| Decision | Default | Board |
| --- | ---: | ---: |
| Pick the runnable question | 5/16 | 16/16 |
| Decide whether to recheck an accepted conclusion | 4/8 | 8/8 |
| Total correct | 9/24 | 24/24 |

The new hook does the dependency check for the agent. The ordinary checkpoint
lists open items and can suggest a blocked question. This comparison measures
the decision possible from one injection. An agent allowed to inspect the graph
could recover additional information in either condition. We ran one paired
trial, without live host sessions, tool execution by the models or a measure of
end-to-end task completion.

## How the cases work

- **Scheduling.** The [TaskBench multimedia dataset](https://github.com/microsoft/JARVIS/tree/main/taskbench)
  supplies tool names and dependency edges. We use DAG rows with at least four
  tools, unique names, edges that cover every tool and a single possible first
  task. Each tool becomes a question and work item. Creation order is shuffled
  by row ID. On alternating rows we complete the first task when that leaves
  exactly one choice. The expected answer comes from the original prerequisites.
  The CLI's selection matched all 220 eligible plans. The agents received the
  first 16. This adaptation starts with known dependencies and skips tool planning.
- **Evidence.** Eight synthetic variations start with an accepted answer in
  the [receipt investigation](../examples/receipt-investigation/README.md).
  The same prompt is repeated after an intervention. Withdrawal, rejection,
  changed content and counterevidence warrant a recheck. A note, unrelated
  question, separate dependency completion and no change do not. Board mode
  surfaced all four warnings and suppressed all four controls.
- **Prompt selection.** A third Luna agent wrote [12 relevant prompts and
  eight near misses](board-prompts.json) from descriptions of the six questions.
  We used them to refine the lexical filter, so they are development cases.
  Each prompt starts in a fresh session scoped to the receipts graph.
- **Unrelated prompts.** All 500 questions from the
  [LongMemEval oracle split](https://huggingface.co/datasets/xiaowu0162/longmemeval-cleaned)
  serve as off-topic requests against that same graph. We only test whether
  the hook interrupts. We do not grade answers to LongMemEval questions.

| Automatic prompt check | Default | Board |
| --- | ---: | ---: |
| Correct question ranked first | 10/12 | 11/12 |
| Unwanted injections on nearby topics | 3/8 | 1/8 |
| Unwanted injections on unrelated prompts | 0/500 | 0/500 |

The board missed a paraphrase about simulating a delayed response. It also
mistook an API health-check retry for the receipt delay test. A small development
set cannot establish the interruption rate in real projects.

## Reproduce the comparison

Run from the repository root with Python 3.10 or later. The two downloads are
pinned. The preparation step uses temporary graph and session directories.

```sh
out=$(mktemp -d)
curl -fLsS https://raw.githubusercontent.com/microsoft/JARVIS/ddeda8faadb153488e6b7fa9822e330b503631f5/taskbench/data_multimedia/data.json -o "$out/tasks.jsonl"
curl -fLsS https://huggingface.co/datasets/xiaowu0162/longmemeval-cleaned/resolve/98d7416c24c778c2fee6e6f3006e7a073259d48f/longmemeval_oracle.json -o "$out/memory.json"
python3 -m evals.board prepare "$out/tasks.jsonl" "$out/memory.json" "$out"
cp evals/board-luna/*.answers.json "$out/"
python3 -m evals.board grade "$out"
```

Preparation runs the Python adapters for Codex and OpenCode on alternating
cases, balancing both modes across hosts. It writes `A.jsonl`, `B.jsonl`, and
`key.json`. Grading reports pairs of correct and total counts. The checked-in
answers replay the recorded trial. They apply to the following packet hashes.

| Packet | SHA-256 |
| --- | --- |
| A.jsonl | `6f540be28e6685cdba99663963d2c1755b0a41884926352cf87300b8cc6df6aa` |
| B.jsonl | `02e320c495c3901c60f4580ad4658043a71e41e81de54bf63e6bc757e4e277b2` |

For a fresh trial, give each model only its own packet. Ask each to answer
each row independently from its context, choose the best option even if
uncertain, and return a JSON object mapping IDs to question IDs, KEEP or
RECHECK. Save the responses as `A.answers.json` and `B.answers.json` in the
output directory before running the grade command. Missing answers count as
incorrect.
