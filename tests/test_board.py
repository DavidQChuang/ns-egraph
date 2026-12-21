import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from egraph import Graph, GraphError, IssueBoard

ROOT = Path(__file__).resolve().parents[1]
RECEIPTS = ROOT / "examples/receipt-investigation/receipts.json"


class BoardTests(unittest.TestCase):
    def setUp(self):
        self.g = Graph.load(RECEIPTS)

    def test_receipt_board_and_handoff(self):
        b = IssueBoard(self.g)
        self.assertEqual({qid: card["lane"] for qid, card in b.cards.items()}, {
            "q-3": "Answered", "q-4": "Review", "q-5": "In progress",
            "q-6": "Blocked", "q-7": "Ready", "q-8": "Blocked"})
        self.assertEqual(b.next_issue()["id"], "q-4")
        self.assertIn("w-10", b.cards["q-6"]["action"])
        self.assertIn("export", b.cards["q-8"]["action"])
        handoff = b.issue("q-4")
        self.assertEqual(set(handoff["nodes"]), {"q-4", "goal-2", "w-9", "obs-17", "obs-19",
                                                  "src-16", "src-18", "c-20"})
        self.assertEqual(len(handoff["links"]), 9)
        self.assertIn("M42", handoff["nodes"]["obs-19"]["payload"]["quote"])
        self.assertEqual(handoff["revision"], 33)
        self.assertEqual(len(b.changes(33)), 0)
        with self.assertRaises(GraphError):
            b.issue("obs-19")

    def test_link_and_withdrawal_history(self):
        g = self.g
        g.set_state("q-4", "answered")
        self.assertEqual(IssueBoard(g).cards["q-4"]["lane"], "Answered")
        g.retract("obs-19", "test export")
        b = IssueBoard(g)
        self.assertEqual(b.next_issue()["id"], "q-4")
        self.assertEqual(b.cards["q-4"]["lane"], "Review")
        self.assertIn("obs-19", b.cards["q-4"]["action"])
        self.assertEqual(g.state("q-4"), "answered")
        self.assertEqual([(c["id"], c["before"], c["lane"]) for c in b.changes(34)],
                         [("q-4", "Answered", "Review")])
        self.assertEqual(b.changes(30)[0]["before"], "In progress")
        with self.assertRaises(GraphError):
            b.changes(36)

    def test_rejection_revision_and_counterevidence(self):
        for event in ("reject", "revise", "refute"):
            with self.subTest(event=event):
                g = Graph.load(RECEIPTS)
                g.set_state("q-4", "answered")
                if event == "reject":
                    g.verify_source("src-16", "rejected", "wrong file")
                elif event == "revise":
                    g.revise("obs-19", {"quote": "Different data"})
                else:
                    g.link("refutes", "obs-15", "c-20")
                self.assertEqual(IssueBoard(g).cards["q-4"]["lane"], "Review")

    def test_multiple_work_items_and_no_actionable_question(self):
        g = Graph.new("Steps", "Run steps")
        q = g.add("question", "Can it run?")
        w = g.add("work", "Blocked", derives_from=[q])
        dep = g.add("work", "Prerequisite")
        g.link("depends_on", w, dep)
        self.assertIsNone(IssueBoard(g).next_issue())
        other = g.add("work", "Available", derives_from=[q])
        self.assertEqual(IssueBoard(g).next_issue()["ready"], [other])
        g.set_state(other, "running")
        self.assertIsNone(IssueBoard(g).next_issue())
        g.set_state(other, "done")
        before = g.d["revision"]
        g.set_state(dep, "done")
        self.assertEqual(IssueBoard(g).changes(before)[0]["lane"], "Ready")
        g.set_state(q, "parked")
        self.assertIsNone(IssueBoard(g).next_issue())
        self.assertEqual(IssueBoard(g).changes(before)[0]["lane"], "Parked")

    def test_cli_views_read_only(self):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / "receipts.json"
            path.write_bytes(RECEIPTS.read_bytes())
            stamp = path.stat().st_mtime_ns
            for command, expected in [(["board"], "Blocked"), (["issue", "q-4"], "supports"),
                                      (["next"], "q-4"), (["changes", "--since", "30"], "Review")]:
                cmd = [sys.executable, ROOT / "egraph.py", path, *command]
                self.assertIn(expected, subprocess.check_output(cmd, text=True))
                self.assertIn(expected, json.dumps(json.loads(subprocess.check_output([*cmd, "--json"]))))
            self.assertEqual(stamp, path.stat().st_mtime_ns)
            self.assertEqual(path.read_bytes(), RECEIPTS.read_bytes())

    def test_hypothesis_work_and_unrelated_goal_evidence(self):
        g = self.g
        question = g.add("question", "Why slow?", derives_from=["goal-2"])
        hypothesis = g.add("hypothesis", "A queue", derives_from=[question])
        work = g.add("work", "Read queue", derives_from=[hypothesis])
        g.set_state(work, "running")
        g.link("supports", "obs-15", "goal-2")
        issue = IssueBoard(g).issue(question)
        self.assertEqual(issue["lane"], "In progress")
        self.assertIn(work, issue["nodes"])
        self.assertNotIn("obs-15", issue["nodes"])

    def test_changes_include_new_support_without_lane_change(self):
        before = self.g.d["revision"]
        self.g.link("supports", "obs-15", "c-20")
        self.assertEqual([c["id"] for c in IssueBoard(self.g).changes(before)], ["q-4"])
