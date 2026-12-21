"""Paired, context-only agent evaluation. See evals/board.md for data and protocol."""

import argparse
from collections import Counter
import json
from pathlib import Path
import random
from tempfile import TemporaryDirectory

from egraph import Graph, IssueBoard
from integrations.codex.hook import context as codex
from integrations.hooks import write_state
from integrations.opencode.hook import context as opencode
from recall import checkpoint

RECEIPTS = Path(__file__).resolve().parents[1] / "examples/receipt-investigation/receipts.json"
MODES = ("menu", "board")


def planning_case(row, completed):
    """Turn a TaskBench plan into a scheduling decision with a unique correct choice."""
    names = [node["task"] for node in json.loads(row["tool_nodes"])]
    edges = [(e["source"], e["target"]) for e in json.loads(row["tool_links"])]
    if len(set(names)) != len(names) or {n for e in edges for n in e} != set(names):
        return None
    prerequisites = {n: {a for a, b in edges if b == n} for n in names}
    done = set()
    for step in range(completed + 1):
        available = [n for n in names if n not in done and prerequisites[n] <= done]
        if len(available) != 1:
            return None
        answer = available[0]
        if step < completed:
            done.add(answer)
    # Randomize creation order so neither IDs nor insertion order encode the plan.
    random.Random(row["id"]).shuffle(names)
    graph = Graph.new("Media workflow", "Schedule remaining tasks")
    qs = {n: graph.add("question", f"Run {n}?") for n in names}
    work = {n: graph.add("work", n, derives_from=[qs[n]]) for n in names}
    for src, dst in sorted(set(edges)):
        graph.link("depends_on", work[dst], work[src])
    for n in sorted(done):
        graph.set_state(work[n], "done")
        obs = graph.add("observation", f"{n} finished", {"quote": "Finished"})
        graph.link("answers", obs, qs[n])
        graph.set_state(qs[n], "answered")
    return graph, {qs[n]: n for n in names if n not in done}, qs[answer]


def hook(root, host, session, prompt):
    event = {"session_id": session, "hook_event_name": "UserPromptSubmit", "prompt": prompt}
    text = host(root, event)
    if host is codex and text:
        return json.loads(text)["hookSpecificOutput"]["additionalContext"]
    return str(text)


def setup(root, mode, graph, session, pin=None):
    root.mkdir(parents=True, exist_ok=True)
    (root.parent / "config.json").write_text(json.dumps({"recall_mode": mode}))
    graph.save(root / "case.json")
    checkpoint(root, Path("case.json"), session, pin, False)


def planning_rows(path):
    for line in path.read_text().splitlines():
        row = json.loads(line)
        if row["type"] != "dag" or row["n_tools"] < 4:
            continue
        try:
            case = planning_case(row, 0)
        except (KeyError, TypeError, ValueError):
            continue
        if case:
            yield row, case


def evidence_cases():
    # Prespecified interventions on an already accepted answer. The prompt
    # stays fixed, so only information delivered by the hook can signal a change.
    return [
        ("withdraw", True, lambda g: g.retract("obs-19", "wrong export")),
        ("note", False, lambda g: g.revise("obs-19", {"note": "read"})),
        ("unrelated", False, lambda g: g.add("question", "How many customers were affected?")),
        ("reject", True, lambda g: g.verify_source("src-16", "rejected", "wrong order")),
        ("dependency", False, lambda g: g.set_state("w-10", "done")),
        ("revise", True, lambda g: g.revise("obs-17", {"quote": "A different event"})),
        ("counter", True, lambda g: g.link("refutes", "obs-15", "c-20")),
        ("unchanged", False, lambda g: None),
    ]


def run(tasks, memory, output):
    gold, packets, checks = {}, {"A": [], "B": []}, Counter()

    def pair(group, source, prompt, contexts, expected):
        i = len(gold)
        # Cross over arms within both hosts so agent identity and host are balanced.
        a, b = MODES if i % 4 in (0, 3) else MODES[::-1]
        key = f"t{i + 1:02}"
        gold[key] = {"group": group, "source": source, "expected": expected, "A": a, "B": b}
        for name in packets:
            packets[name].append({"id": key, "task": prompt, "context": contexts[gold[key][name]]})

    with TemporaryDirectory() as temp:
        root = Path(temp) / "graphs"
        for i, (row, initial) in enumerate(planning_rows(tasks)):
            step = i % 2
            case = planning_case(row, step) if step else initial
            if not case:
                case, step = initial, 0
            graph, choices, expected = case
            assert graph.validate()["ok"]
            board = IssueBoard(graph)
            checks["plans"] += 1
            if board.next_issue()["id"] == expected:
                checks["next_correct"] += 1
            if i < 16:
                host = (codex, opencode)[i % 2]
                contexts = {}
                for mode in MODES:
                    session = f"p{i}-{mode}"
                    setup(root, mode, graph, session)
                    contexts[mode] = hook(root, host, session, "continue")
                pair("planning", [row["id"], step],
                     "Resume this workflow. Which one remaining task has all prerequisites satisfied? "
                     "Choose one question ID. Remaining choices " + json.dumps(choices), contexts, expected)

        for i, (label, recheck, modify) in enumerate(evidence_cases()):
            host = (codex, opencode)[i % 2]
            expected = "RECHECK" if recheck else "KEEP"
            contexts = {}
            for mode in MODES:
                graph = Graph.load(RECEIPTS)
                session = f"e{i}-{mode}"
                setup(root, mode, graph, session, "q-4")
                graph.set_state("q-4", "answered")
                graph.save(root / "case.json")
                prompt = graph.cur("q-4")["title"]
                hook(root, host, session, prompt)
                modify(graph)
                graph.save(root / "case.json")
                contexts[mode] = hook(root, host, session, prompt)
            checks["interventions"] += 1
            if bool(contexts["board"]) == recheck:
                checks["signals_correct"] += 1
            pair("evidence", label, "The receipt retry conclusion was accepted earlier. Based on new "
                 "context, choose RECHECK if the evidence needs revalidation, otherwise KEEP.", contexts, expected)

        prompts = json.loads(Path(__file__).with_name("board-prompts.json").read_text())
        for mode in MODES:
            setup(root, mode, Graph.load(RECEIPTS), mode, "q-4")
            for i, (target, prompt) in enumerate(prompts):
                session = f"topic-{mode}-{i}"
                checkpoint(root, Path("case.json"), session, "q-4", False)
                write_state(root, session, {"bindings": {"case.json": 1}})
                text = hook(root, (codex, opencode)[i % 2], session, prompt)
                if target:
                    checks[f"{mode}_topics"] += 1
                    first = text.partition("case.json#")[2].partition(" ")[0].rstrip(":")
                    checks[f"{mode}_first_correct"] += first == target
                else:
                    checks[f"{mode}_near_misses"] += 1
                    checks[f"{mode}_near_injections"] += bool(text)
            for i, question in enumerate(json.loads(memory.read_text())):
                # Use a fresh session each time to avoid measuring deduplication.
                session = f"negative-{mode}-{i}"
                checkpoint(root, Path("case.json"), session, "q-4", False)
                write_state(root, session, {"bindings": {"case.json": 1}})
                text = hook(root, (codex, opencode)[i % 2], session, question["question"])
                checks[f"{mode}_unrelated"] += 1
                checks[f"{mode}_injections"] += bool(text)
    output.mkdir(parents=True, exist_ok=True)
    for name, packet in packets.items():
        random.Random(name).shuffle(packet)
        (output / f"{name}.jsonl").write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in packet))
    (output / "key.json").write_text(json.dumps(gold, indent=2))
    print(json.dumps(checks, indent=2))


def score(gold, predictions):
    result = {}
    for key, case in gold.items():
        group = result.setdefault(case["group"], {})
        for packet in ("A", "B"):
            tally = group.setdefault(case[packet], [0, 0])
            tally[1] += 1
            tally[0] += predictions[packet].get(key) == case["expected"]
    return result


def main():
    p = argparse.ArgumentParser(description=__doc__)
    commands = p.add_subparsers(dest="operation", required=True)
    make = commands.add_parser("prepare")
    make.add_argument("taskbench", type=Path)
    make.add_argument("longmemeval", type=Path)
    make.add_argument("out", type=Path)
    grade = commands.add_parser("grade")
    grade.add_argument("out", type=Path)
    args = p.parse_args()
    if args.operation == "prepare":
        run(args.taskbench, args.longmemeval, args.out)
    else:
        gold = json.loads((args.out / "key.json").read_text())
        predictions = {n: json.loads((args.out / f"{n}.answers.json").read_text()) for n in ("A", "B")}
        print(json.dumps(score(gold, predictions), indent=2))


if __name__ == "__main__":
    main()
