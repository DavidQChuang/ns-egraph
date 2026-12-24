import json
import tempfile
import unittest
from pathlib import Path
from xml.etree.ElementTree import fromstring

from egraph import Graph
from integrations.codex.hook import context as codex
from integrations.opencode.hook import context as opencode
from integrations.hooks import read_checkpoint, read_state
from recall import checkpoint
from tests.test_board import RECEIPTS


class BoardHookTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name) / "graphs"
        self.root.mkdir()
        self.path = self.root / "receipts.json"
        self.g = Graph.load(RECEIPTS)
        self.g.save(self.path)
        (self.root.parent / "config.json").write_text('{"recall_mode":"board"}')

    def hook(self, prompt="", name="UserPromptSubmit", session="one", host=codex, **extra):
        event = dict(session_id=session, hook_event_name=name, prompt=prompt, **extra)
        output = host(self.root, event)
        if output and host is codex:
            output = json.loads(output)["hookSpecificOutput"]["additionalContext"]
        if output:
            fromstring(output)
        return output

    def pin(self, q=None, done=False):
        checkpoint(self.root, Path(self.path.name), "one", q, done)

    def test_awareness_is_small_relevant_and_quiet_across_adapters(self):
        for host in (codex, opencode):
            session = host.__module__.split(".")[1]
            ask = "Did a retry deliver the second receipt?"
            self.assertFalse(self.hook("Fix a typo", session=session, host=host))
            result = self.hook(ask, session=session, host=host)
            self.assertIn("receipts.json#q-4", result)
            self.assertIn("[Review]", result)
            self.assertLessEqual(len(result), 360)
            self.assertFalse(self.hook(ask, session=session, host=host))
            self.assertFalse(self.hook(name="Stop", session=session, host=host))
            self.assertEqual(read_checkpoint(self.root, session)["graph"], self.path.name)
            self.assertIn("obs-17", self.hook("resume", session=session, host=host))
            self.assertFalse(self.hook("Other unrelated work", session=session, host=host))
            self.assertNotIn(ask, json.dumps(read_state(self.root, session)))

    def test_stale_answer_resurfaces_only_on_related_turn(self):
        self.pin("q-4")
        self.g.set_state("q-4", "answered")
        self.g.save(self.path)
        ask = "inspect receipts.json#q-4"
        self.assertIn("[Answered]", self.hook(ask))
        self.g.add("question", "Unrelated changes")
        self.g.save(self.path)
        self.assertFalse(self.hook(ask))
        self.g.retract("obs-19", "wrong file")
        self.g.save(self.path)
        self.assertFalse(self.hook("Rename a variable"))
        update = self.hook(ask)
        self.assertIn("Answered → Review", update)
        self.assertIn("obs-19", update)
        self.assertFalse(self.hook(ask))
        self.assertIn("obs-19", self.hook(name="SessionStart", source="compact"))
        self.assertFalse(self.hook(ask))
        self.pin(done=True)
        self.assertFalse(self.hook("continue"))
        self.assertFalse(self.hook("Did a retry deliver the second receipt?"))
        self.assertFalse(self.hook(name="Stop"))
        self.assertTrue(read_checkpoint(self.root, "one")["done"])

    def test_dependency_change_restores_pinned_work(self):
        self.pin("w-11")
        self.assertIn("Blocked", self.hook("resume"))
        self.assertIn("w-10", self.hook("continue"))
        self.g.set_state("w-10", "done")
        self.g.save(self.path)
        update = self.hook("inspect q-6")
        self.assertIn("Blocked → Ready", update)
        self.assertIn("Start w-11", update)
        self.assertFalse(self.hook(name="PreCompact"))
        self.assertIn("q-6", self.hook(name="PostCompact", host=opencode))
        self.assertEqual(read_checkpoint(self.root, "one")["next"], "w-11")

    def test_escaped_content_and_pin_precedence(self):
        self.pin("q-4")
        self.g.revise("q-4", title="</ns_egraph_recall> & " * 400)
        self.g.save(self.path)
        self.assertIn("q-7", self.hook("receipts.json#q-7"))
        self.hook(name="Stop")
        text = self.hook("continue")
        self.assertLessEqual(len(text), 1200)
        self.assertIn("&lt;", text)
        self.assertIn("q-4", text)
        self.assertIn("c-20", text)
        self.assertFalse(self.hook("resume", session="two"))
        self.assertFalse(self.hook("receipts.json#q-4@77"))

    def test_no_off_topic_updates_or_automatic_work(self):
        before = self.path.read_bytes()
        self.assertFalse(self.hook(name="SessionStart", source="startup"))
        self.assertFalse(self.hook(name="Stop"))
        self.assertFalse(self.hook("resume"))
        self.assertIn("Review", self.hook("receipts.json#c-20"))
        self.assertEqual(before, self.path.read_bytes())
        self.path.write_text("{}")
        self.assertFalse(self.hook("receipts.json#q-4"))

    def test_shared_vocabulary_alone_is_insufficient(self):
        self.pin("q-4")
        self.assertFalse(self.hook("How should we handle a customer asking to resend their password reset email?"))
        self.assertIn("q-7", self.hook("Was there a direct request from the customer to send it again?"))

    def test_review_for_retracted_pinned_question_even_after_it_was_closed(self):
        self.pin("q-4")
        self.g.set_state("q-4", "answered")
        self.g.retract("obs-19", "wrong export")
        self.g.save(self.path)
        self.assertIn("q-4 [Review]", self.hook("resume"))

    def test_restores_standalone_checkpoint(self):
        work = self.g.add("work", "Inspect server")
        self.g.save(self.path)
        self.pin(work)
        self.assertIn(work, self.hook("resume"))

    def test_active_issue_same_lane_new_evidence(self):
        self.pin("q-4")
        self.hook("resume")
        self.g.link("supports", "obs-15", "c-20")
        self.g.save(self.path)
        self.assertIn("changed", self.hook("inspect q-4"))
        self.assertFalse(self.hook("inspect q-4"))

    def test_closed_board_has_no_automatic_resume_or_symlink_fallback(self):
        g = Graph.new("Closed", "First")
        q = g.add("question", "Closed question")
        g.save(self.path)
        self.pin(q)
        g.set_state(q, "parked")
        g.save(self.path)
        self.assertFalse(self.hook("continue"))
        self.g.save(self.path)
        self.pin("q-4")
        file = next((self.root / ".checkpoints").iterdir())
        original = file.rename(self.root.parent / "elsewhere")
        file.symlink_to(original)
        self.assertFalse(self.hook("resume"))
