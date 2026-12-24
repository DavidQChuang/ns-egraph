# ns-egraph

Track an investigation in one local JSON file. Link questions to work, observations, and sources so you can see why a decision was made. Evidence links pin specific revisions. If the evidence changes, you can see which conclusions need another look.

The core CLI runs on **Python 3.10+** with only the standard library. Copy `egraph.py` anywhere to work with a single graph, or use the full checkout for recall and agent integrations. See the [CLI guide](cli.md) for the complete workflow and command reference.

## Table of contents

- [Quick start](#quick-start)
  - [Using the CLI in scripts](#using-the-cli-in-scripts)
- [Investigation board](#investigation-board)
- [Recall and resume](#recall-and-resume)
- [Automatic recall in agent hosts](#automatic-recall-in-agent-hosts)
  - [Recall modes](#recall-modes)
- [Optional semantic recall](#optional-semantic-recall)
- [Browse graphs in OpenChamber](#browse-graphs-in-openchamber)
- [Tests and evaluations](#tests-and-evaluations)

## Quick start

Run this example from the repository root. It creates a temporary graph, answers a question from a fictional timetable, and records the evidence behind the decision.

```sh
graph="$(mktemp -d)/delivery.json"
python3 egraph.py "$graph" --actor sam init --title "Delivery schedule" --origin "Which day is the next delivery?"
python3 egraph.py "$graph" add goal --title "Establish the delivery day"
python3 egraph.py "$graph" add question --title "What does the timetable say?" --from goal-2
python3 egraph.py "$graph" add source --title "Depot timetable"
python3 egraph.py "$graph" add observation --title "Friday delivery" --quote "Next delivery: Friday" --cites src-4
python3 egraph.py "$graph" link answers obs-5 q-3
python3 egraph.py "$graph" state q-3 answered
python3 egraph.py "$graph" link supports obs-5 goal-2
python3 egraph.py "$graph" accept goal-2 --edges e5 --rationale "The timetable gives an explicit day."
python3 egraph.py "$graph" validate
python3 egraph.py "$graph" render
```

`render` prints the graph as Mermaid. The same observation answers the question and supports the decision.

```mermaid
flowchart TD
  classDef origin stroke-width:3px
  origin_1(["Which day is the next delivery?<br/>Origin · recorded by sam"])
  class origin_1 origin
  goal_2{{"Establish the delivery day<br/>Goal · met"}}
  q_3[/"What does the timetable say?<br/>Question · answered"/]
  src_4[("Depot timetable<br/>Source · unverified")]
  obs_5("Friday delivery<br/>Observation · active")
  origin_1 -->|spawns| goal_2
  goal_2 -->|derives| q_3
  obs_5 -->|cites| src_4
  obs_5 -->|answers| q_3
  obs_5 -->|supports| goal_2
```

What if the depot replaces the timetable? Retract the observation and inspect the goal. Its state changes from `met` to `needs_review`.

```sh
python3 egraph.py "$graph" retract obs-5 --reason "Timetable superseded"
python3 egraph.py "$graph" overview
```

### Using the CLI in scripts

- Use the IDs returned by each write. IDs are local to a graph, and the example assumes a fresh file. Pass `--actor NAME` before a command to attribute a write.
- **Keep one writer per graph.** Concurrent writes can overwrite each other. Graphs use the `ns-egraph/1` JSON format.
- Verify sources independently and record the verdict with [`verify-source`](cli.md#verify-source-and-accept). A graph can pass validation with warnings about unverified sources.
- In Python, import `Graph` from `egraph`. Use `Graph.new(title, origin)` or `Graph.load(path)`, then `graph.save(path)` with a `pathlib.Path`. Discard the in-memory copy after a failed mutation.

## Investigation board

Each question becomes a card. Its links determine whether work can start, what's blocking it, and whether an answer needs review. In the [duplicate receipts example](examples/receipt-investigation/README.md), the agent finished tracing the retry, but a reviewer still needs to check the delivery logs.

```sh
graph=examples/receipt-investigation/receipts.json
python3 egraph.py "$graph" board
python3 egraph.py "$graph" next
python3 egraph.py "$graph" issue q-4 --json
python3 egraph.py "$graph" changes --since 30
```

These [read-only commands](cli.md#investigation-board) show the board, pick an actionable question, inspect its links, and compare revisions. All four accept `--json`.

## Recall and resume

`recall.py` searches graph files directly inside a directory. In the [greenhouse investigation](examples/greenhouse.json), the [observations](examples/greenhouse-notes.md) support watering the east bed first. Whether the seedlings recover is still open.

```sh
python3 recall.py recall examples "Did we rule out heat in the east bed?"
python3 recall.py recall examples "greenhouse.json#obs-9"
python3 recall.py recall examples "Explain photosynthesis"
```

Recall matches exact references, aliases, external IDs, or distinctive title words. It follows evidence links and returns up to three revision-linked records within 5,000 characters. The last query has no match and prints nothing. Check flagged conclusions against their sources before relying on them.

Save the open question as a checkpoint, resume from the latest graph, then close the checkpoint when the work is finished.

```sh
python3 recall.py checkpoint examples greenhouse.json --next q-11
python3 recall.py resume examples
python3 recall.py checkpoint examples greenhouse.json --done
```

Use `--session NAME` to separate tasks. [Checkpoints](cli.md#checkpoint-and-resume) live in `.checkpoints/` under the graph directory. If the pinned item is resolved, resume looks for other open work.

## Automatic recall in agent hosts

From this checkout, install one integration at the target project's root. Replace `codex` with the host name from the table. Rerun the command to update an installation.

```sh
python3 install.py install codex --project /path/to/project
```

The installer copies the CLI and guide to `.ns-egraph/tool/` and creates `.ns-egraph/graphs/` for project memory. A local `.gitignore` keeps new memory directories out of commits. Reopen the project to load the hooks.

| Host | Project files and setup |
| --- | --- |
| `codex` | [Hooks](https://developers.openai.com/codex/hooks/) in `.codex/hooks.json` and a [skill](https://developers.openai.com/codex/skills/) in `.agents/skills/ns-egraph/`. Review and trust the commands with `/hooks` after installation or changes. `AGENTS.md` stays unchanged. |
| `opencode` | OpenCode 2 [plugin](https://opencode.ai/docs/plugins/) in `.opencode/plugins/ns-egraph/index.js`. |
| `claude` | Claude Code [hooks](https://code.claude.com/docs/en/hooks) in `.claude/settings.local.json` and guidance in `.claude/rules/ns-egraph.md`. |
| `kiro` | [Hooks](https://kiro.dev/docs/hooks/) in `.kiro/hooks/ns-egraph.json` and [steering](https://kiro.dev/docs/steering/) in `.kiro/steering/ns-egraph.md`. Add `--kiro-agent .kiro/agents/my-agent.json` to register an existing workspace profile. |

Codex and OpenCode save checkpoints at turn end and before compaction. Type `continue` or `resume` in the same session to pick up the next item.

On Windows or outside Git, start Codex at the project root. Codex restores context on session resume and after compaction. Kiro uses [`PostCompact`](https://kiro.dev/docs/hooks/types/) in the IDE and CLI V3.

### Recall modes

Set `recall_mode` in the project's `.ns-egraph/config.json` and reopen the host. For example, use `{"recall_mode": "board"}` to surface one relevant question at a time.

| Mode | What the agent receives |
| --- | --- |
| `menu` (default) | A short list of [matching titles](cli.md#menu-and-questions). |
| `board` | [One issue](cli.md#issue-recall) on a match, with repeats suppressed until it changes. Resume restores a longer brief. |
| `excerpt` | A matching record and related evidence, with optional [semantic fallback](#optional-semantic-recall). |

To remove an integration, run `python3 install.py remove codex --project /path/to/project` with the appropriate host name. Removal preserves graphs, checkpoints, and the shared CLI. The installer reports local edits to managed files before applying changes.

## Optional semantic recall

After a text miss, `--semantic` tries a local English embedding model. Weak matches stay silent. The first index build downloads `BAAI/bge-small-en-v1.5` through FastEmbed.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-semantic.txt
.venv/bin/python recall.py index examples --download
.venv/bin/python recall.py recall examples "Why were the plants drooping?" --semantic
```

For an installed host, select `excerpt` mode, add a graph to the project, then prepare the installed tool's environment. Substitute your host name for `codex`.

```sh
project=/path/to/project
tool="$project/.ns-egraph/tool"
python3 -m venv "$tool/.venv"
"$tool/.venv/bin/python" -m pip install -r "$tool/requirements-semantic.txt"
"$tool/.venv/bin/python" "$tool/recall.py" index "$project/.ns-egraph/graphs" --download
python3 install.py install codex --project "$project" --semantic
```

After editing graphs, rerun `recall.py index DIRECTORY` with the same Python environment. Keep the local `.semantic/` cache out of Git.

## Browse graphs in OpenChamber

In OpenChamber 2.8.0+, open **Settings → Extensions → Add**, enter the absolute path to the [extension folder](integrations/openchamber/) on the machine running OpenChamber, and approve project file access.

Open **Exploration Graphs** in the right sidebar. Select a file from the active project's `.ns-egraph/graphs/` and switch between **Raw JSON** and **MMD** (Mermaid source). **Refresh** picks up changes. The panel is read-only.

The built panel is included. To rebuild it, run `npm ci` and `npm run build` in `integrations/openchamber/`. Run `npm test` there to check the renderer against the Python CLI.

## Tests and evaluations

Run the offline tests and the [synthetic recall and checkpoint cases](evals/cases.json) from the repository root.

```sh
python3 -B -m unittest -v
python3 -B -m evals.run --output /tmp/ns-egraph-eval.json
```

To compare lexical and semantic recall, use the [local model setup](#optional-semantic-recall) and run `.venv/bin/python -B -m evals.run --model-cache examples/.semantic/models`.

The [board evaluation](evals/board.md) compares agent decisions and unwanted interruptions with menu and board recall. It includes the GPT-6 Luna results and reproduction steps.
