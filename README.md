# ns-egraph

Track a bounded investigation in one local JSON file. Each question, hypothesis, source, observation, and claim has its own ID. Evidence links pin revisions so a reader can reconstruct why a goal was accepted. The CLI ranks open work, checks stop conditions, and renders Mermaid.

Copy `egraph.py` anywhere with Python 3.10+ and run it directly. It uses only the standard library. A graph path is relative to the caller's working directory unless you give an absolute path.

See the [agent CLI guide](cli.md) for the investigation workflow, command syntax, and checkpoint behavior.

## Try a session

Run these commands in a directory with `egraph.py`, starting with a new graph file. Each write prints the assigned ID or revision. The example IDs apply to this sequence.

```sh
python3 egraph.py sample.json --actor sam init --title "Delivery schedule" --origin "Which day is the next delivery?"
python3 egraph.py sample.json add goal --title "Establish the delivery day"
python3 egraph.py sample.json add question --title "What does the timetable say?" --from goal-2 --refs order-42
python3 egraph.py sample.json frontier
python3 egraph.py sample.json add source --title "Depot timetable"
python3 egraph.py sample.json add observation --title "Friday delivery" --quote "Next delivery: Friday" --cites src-4
python3 egraph.py sample.json link answers obs-5 q-3
python3 egraph.py sample.json state q-3 answered
python3 egraph.py sample.json link supports obs-5 goal-2
python3 egraph.py sample.json accept goal-2 --edges e5 --rationale "The timetable gives an explicit day."
python3 egraph.py sample.json validate
python3 egraph.py sample.json overview
python3 egraph.py sample.json render > sample.mmd
```

The sample produces this top-down graph in `sample.mmd`. The origin node shows the original request and who recorded it.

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

Here the quote represents a sample input. In actual use, save or identify the underlying source. To see how a correction affects the decision, run `python3 egraph.py sample.json retract obs-5 --reason "Timetable superseded"`, then inspect `overview` again. The goal now needs review.

## Larger example

In this fictional greenhouse investigation, the east bed wilted while the west bed did not. A paired measurement supports low soil moisture and rules out heat alone for that comparison. The gardener chooses watering as the first intervention and leaves a follow-up question open to see whether the seedlings recover. The graph records a decision from the available evidence. Recovery still needs to be measured. Validation also warns that the evidence comes from a single unverified source and that the moisture hypothesis needs a test that could disconfirm it.

Explore the saved [graph](examples/greenhouse.json) and its [sample observations](examples/greenhouse-notes.md) from the project directory.

```sh
python3 egraph.py examples/greenhouse.json validate
python3 egraph.py examples/greenhouse.json overview
python3 egraph.py examples/greenhouse.json frontier
python3 egraph.py examples/greenhouse.json render
```

```mermaid
flowchart TD
  classDef origin stroke-width:3px
  origin_1(["Why did seedlings wilt in the east bed?<br/>Origin · recorded by gardener"])
  class origin_1 origin
  goal_2{{"Choose the first intervention<br/>Goal · met"}}
  q_3[/"What changed before the wilting?<br/>Question · answered"/]
  h_4[\"The east bed received too little water<br/>Hypothesis · supported"\]
  h_5[\"Heat alone explains the wilting<br/>Hypothesis · refuted"\]
  w_6["Compare east and west beds<br/>Work · done"]
  src_7[("Paired observations at noon<br/>Source · unverified")]
  obs_8("East soil was drier than west soil<br/>Observation · active")
  obs_9("Both beds had the same temperature<br/>Observation · active")
  c_10[["Watering is the better first intervention<br/>Claim · active"]]
  q_11[/"Do seedlings recover after watering?<br/>Question · open"/]
  w_12["Check the beds again tomorrow<br/>Work · open"]
  origin_1 -->|spawns| goal_2
  goal_2 -->|derives| q_3
  q_3 -->|derives| h_4
  q_3 -->|derives| h_5
  q_3 -->|derives| w_6
  w_6 -->|yields| src_7
  w_6 -->|yields| obs_8
  obs_8 -->|cites| src_7
  w_6 -->|yields| obs_9
  obs_9 -->|cites| src_7
  obs_8 -->|answers| q_3
  obs_9 -->|answers| q_3
  obs_8 -->|supports| h_4
  obs_9 -->|refutes| h_5
  obs_8 -->|supports| c_10
  obs_9 -->|supports| c_10
  c_10 -->|supports| goal_2
  c_10 -->|derives| q_11
  q_11 -->|derives| w_12
  style h_5 stroke-dasharray: 5 5
```

## An investigation board for agents

Every question becomes a card. Follow its links to inspect evidence, find work that can start, or see why an earlier answer needs review. Try the [duplicate receipts example](examples/receipt-investigation/README.md) from the repository root.

```sh
graph=examples/receipt-investigation/receipts.json
python3 egraph.py "$graph" board
python3 egraph.py "$graph" next
python3 egraph.py "$graph" issue q-4 --json
python3 egraph.py "$graph" changes --since 30
```

These commands are read-only. The [CLI guide](cli.md#investigation-board) explains how work, prerequisites, and evidence determine the lane.

## Use with agents or scripts

- Set `--actor NAME` before the command on each write to attribute it. The default is `user`. Pass domain metadata as a JSON object with `--payload`. References supplied with `--refs` are opaque external IDs.
- Run `python3 egraph.py --help` for the command list or `python3 egraph.py sample.json add --help` for command options. The board commands accept `--json`, `brief` prints text and `render` writes Mermaid. Validation exits 1 for graph errors and 0 when it passes, including with warnings.
- For Python callers, import `Graph` from `egraph`. Use `Graph.new(title, origin)` or `Graph.load(Path(...))`, apply operations, and call `save(Path(...))` to persist. After a failed mutation, discard the in-memory working copy before saving.
- Use a single writer per graph. Each CLI write replaces the file atomically, but overlapping read-modify-write operations can lose updates. Node IDs are scoped to their graph.
- `verify-source` records an external verification verdict and a report reference. The caller verifies the artifact. After rejecting a source, review its cited observations and retract affected evidence to reopen dependent accepted goals.

## File format

Graphs use the `ns-egraph/1` JSON format.

## Recall and resume

Use a flat directory of graph JSON files for each project. Recall looks for exact graph and node references, aliases and external IDs, or a match on at least two distinctive title words. It expands the best match through up to two typed links. Output is capped at three entries and 5,000 characters. Each entry includes the node revision so you can check the underlying record. A miss prints nothing.

Direct counterevidence has priority for the third entry. When the first linked record cites a source two hops away, recall can show that source ahead of a one-hop planning link.

A graph name in the prompt boosts matches from that graph. To retrieve its open work by name alone, explicitly ask for the graph, as in `Continue the greenhouse investigation` or `Show greenhouse.json`.

```sh
python3 recall.py recall examples "Did we rule out heat in the east bed?"
python3 recall.py recall examples "greenhouse.json#obs-9"
python3 recall.py recall examples "Explain photosynthesis"
```

To make an otherwise hard-to-match concept discoverable, give a node a short, unambiguous alias in its payload, such as `{"aliases":["heat"]}` in the greenhouse graph. Recall flags conclusions for review when their evidence is stale or their source was rejected. Use the graph itself to verify a conclusion before relying on it.

Save a checkpoint when you have a durable decision, blocker, or next step. Checkpoints store a graph pointer and an unresolved node ID. Graph edits persist through the existing CLI. A checkpoint reconstructs the resume context from the latest graph and can fall back to its open frontier when the specified item is resolved.

```sh
python3 recall.py checkpoint examples greenhouse.json --next q-11
python3 recall.py resume examples
python3 recall.py checkpoint examples greenhouse.json --done
```

Use `--session NAME` for separate tasks in the same project. The default session is `manual` outside an integrated host. Checkpoints are local JSON files in the memory directory's `.checkpoints/` subdirectory.

### Optional semantic recall

Semantic recall tries a local English embedding model after a text miss. Exact references, aliases, and lexical matches still take precedence. The model chooses a starting node from cached vectors for current node titles and observation text. The same graph walk retrieves related evidence and applies the same review checks. Similarity is a relevance signal, and weak matches produce no output.

From the tool directory, run the following commands. The first index build can download BAAI/bge-small-en-v1.5 with FastEmbed.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-semantic.txt
.venv/bin/python recall.py index examples --download
.venv/bin/python recall.py recall examples "Why were the plants drooping?" --semantic
```

The memory directory's `.semantic/` stores the derived vectors and local model files. Run `recall.py index DIRECTORY` again after editing graphs to refresh changed nodes. Queries use cached vectors for current node revisions. Keep `.semantic/` out of Git.

## Browse graphs in OpenChamber

In OpenChamber 2.8.0 or later, open **Settings → Extensions → Add** and install the [extension folder](integrations/openchamber/) from this checkout. Use its absolute path on the machine running OpenChamber, then approve project file access.

Open **Exploration Graphs** from the right sidebar. Choose a file from the active project or worktree's `.ns-egraph/graphs/` directory, then switch between **Raw JSON** and **MMD** (Mermaid source). Use **Refresh** to pick up files added or edited while the panel is open. The panel reads the files without modifying them.

The folder includes the built panel. To rebuild it after editing the extension, run `npm ci` and `npm run build` from `integrations/openchamber/`. Run `npm test` there to check the renderer against the Python CLI.

## Automatic recall in agent hosts

Run the installer from the checkout and select the target project. Use the same commands with `--project .` when your working directory is the project and you call the installer by its path.

```sh
python3 install.py install claude --project /path/to/project
python3 install.py install codex --project /path/to/project
python3 install.py install kiro --project /path/to/project
python3 install.py install opencode --project /path/to/project
```

Each command sets up one host. The installer copies the CLI and guide to `.ns-egraph/tool/` and creates `.ns-egraph/graphs/`. The integrations find that graph directory beside the installed tool. In a new memory directory, an internal Git ignore file keeps local graph data out of commits.

| Host | Project configuration |
| --- | --- |
| Claude Code | Hooks are merged into `.claude/settings.local.json`. Agent guidance is installed at `.claude/rules/ns-egraph.md`. |
| Codex | Hooks are merged into `.codex/hooks.json`. The [project skill](https://developers.openai.com/codex/skills/) is installed at `.agents/skills/ns-egraph/SKILL.md`. Existing `AGENTS.md` files stay unchanged. |
| Kiro | Hooks are installed at `.kiro/hooks/ns-egraph.json`. Auto-included guidance is installed at `.kiro/steering/ns-egraph.md`. |
| OpenCode 2 | The [project plugin](https://opencode.ai/docs/plugins/) at `.opencode/plugins/ns-egraph/index.js` adds guidance, prompt recall, and automatic checkpoints. |

Restart or reopen the project in the host so it loads the hooks. On a match, prompts receive a short menu of graph titles by default or an excerpt in [excerpt mode](cli.md#menu-and-questions). A bare `continue` or `resume` checks the active session's checkpoint. Recall context fits within 5,000 characters. [Claude Code hooks](https://code.claude.com/docs/en/hooks) · [Kiro hooks](https://kiro.dev/docs/hooks/) · [Kiro steering](https://kiro.dev/docs/steering/)

For local Codex, install at the repository root. Open the trusted project and use `/hooks` to review and trust the [Codex hooks](https://developers.openai.com/codex/hooks/). Repeat the review if the commands change. On macOS and Linux, you can start Codex in a Git subdirectory. On Windows or outside Git, start it at the project root.

Codex runs recall on `UserPromptSubmit` and saves a checkpoint on `Stop` and `PreCompact` when the session has a matching or recently changed graph. On resume or after compaction, `SessionStart` restores the session's open checkpoint. See the [CLI guide](cli.md) to save an explicit next item or mark the task done.

OpenCode saves before compaction and when a turn completes, fails, or is interrupted. It uses the graph the session matched most often, falling back to the most recently changed graph since the last save or session start. Type `continue` or `resume` in the same session to pick up the next open item. To update an existing installation, rerun the OpenCode install command.

To register Kiro hooks with one existing workspace agent profile, select it during installation. The installer adds the steering file to that profile's resources and remembers the profile for removal.

```sh
python3 install.py install kiro --project /path/to/project --kiro-agent .kiro/agents/my-agent.json
```

Kiro post-compaction recovery uses the `PostCompact` trigger in the IDE and CLI V3. Kiro CLI 3.6+ with the V3 engine previews hook output over 3,000 characters and provides a path to the full output. [Kiro hook triggers](https://kiro.dev/docs/hooks/types/)

### Enable issue recall

After installing or updating the host integration, set `"recall_mode": "board"` in the project's `.ns-egraph/config.json` and reopen the host. The default is still `menu`.

On a relevant prompt the hook offers one issue. Ask about `receipts.json#q-4` for an exact match if that graph is in the project's graph directory. The hook suppresses repeats until the issue changes. A bare `resume` or `continue` restores a longer brief from the session checkpoint. Use `--done` on the checkpoint to stop automatic issue recall for this session. See [issue recall](cli.md#issue-recall) for limits and host behavior.

### Enable semantic recall in a host

Start with a regular install. Set `"recall_mode": "excerpt"` in `.ns-egraph/config.json` to use semantic fallback on a text miss. Add at least one graph, then prepare the installed tool's virtual environment and model cache. This example enables semantic recall for Claude Code. Substitute `codex`, `kiro`, or `opencode` for those hosts.

```sh
project=/path/to/project
tool="$project/.ns-egraph/tool"
python3 -m venv "$tool/.venv"
"$tool/.venv/bin/python" -m pip install -r "$tool/requirements-semantic.txt"
"$tool/.venv/bin/python" "$tool/recall.py" index "$project/.ns-egraph/graphs" --download
python3 install.py install claude --project "$project" --semantic
```

### Remove a host integration

```sh
python3 install.py remove claude --project /path/to/project
python3 install.py remove codex --project /path/to/project
python3 install.py remove kiro --project /path/to/project
python3 install.py remove opencode --project /path/to/project
```

Removal unregisters that host's hooks and guidance. The saved graphs, checkpoints, and shared CLI remain available for manual use. A file at a managed guidance or hook path with local edits is reported before changes are applied.

Run the complete offline suite in `tests/` from the repository root with `python3 -B -m unittest -v`.

## Synthetic evaluations

The [board evaluation](evals/board.md) compares the menu and board hooks on agent decisions, evidence changes and irrelevant prompts. It includes a reproducible comparison with GPT-6 Luna.

The [development set](evals/cases.json) has 19 recall cases and five checkpoint cases across three fictional graphs. It checks whether an excerpt contains the expected revision-linked evidence, whether stale conclusions are flagged, whether a miss stays silent, and whether each hook restores the correct session. The runner builds the graphs and checkpoints in a temporary directory. [Evaluation design reference](https://huggingface.co/blog/agentic-evals)

Run the lexical baseline from the repository root. Use `--output` to save the prompts or hook events, expected results, actual output, and timings for inspection.

```sh
python3 -B -m evals.run --output /tmp/ns-egraph-eval.json
```

To compare lexical recall with semantic fallback on the same prompts, use the Python environment and model cache from [the semantic setup](#optional-semantic-recall).

```sh
.venv/bin/python -B -m evals.run --model-cache examples/.semantic/models \
  --output /tmp/ns-egraph-semantic-eval.json
```

The runner reports case failures separately from execution errors. The scores describe retrieval and hook output on this development set. Agent response quality in live hosts requires its own evaluation.
