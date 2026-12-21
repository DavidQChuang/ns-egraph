import json
import unittest

from evals.board import planning_case, score


class BoardEvalTests(unittest.TestCase):
    def test_reference_uses_raw_dependencies(self):
        task = {"id": "t", "tool_nodes": json.dumps([{"task": n} for n in ("join", "parse", "print", "mail")]),
                "tool_links": json.dumps([{"source": a, "target": b} for a, b in
                                          [("parse", "join"), ("join", "print"), ("join", "mail")]])}
        graph, choices, expected = planning_case(task, 1)
        self.assertEqual(choices[expected], "join")
        self.assertNotIn("parse", choices.values())
        self.assertTrue(graph.validate()["ok"])
        self.assertIsNone(planning_case(task, 2))

    def test_missing_predictions_are_wrong(self):
        gold = {"1": {"group": "dag", "expected": "q-2", "A": "menu", "B": "board"}}
        result = score(gold, {"A": {}, "B": {"1": "q-2"}})
        self.assertEqual(result, {"dag": {"menu": [0, 1], "board": [1, 1]}})
