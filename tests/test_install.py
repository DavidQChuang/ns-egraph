import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from integrations.hooks import read_checkpoint

ROOT = Path(__file__).resolve().parents[1]


class TestInstall(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory(prefix="egraph install ")
        self.addCleanup(directory.cleanup)
        self.project = Path(directory.name)

    def installer(self, action, host, *args, ok=True):
        command = [sys.executable, "-B", ROOT / "install.py", action, host, "--project", self.project, *args]
        result = subprocess.run(command, text=True, capture_output=True)
        self.assertEqual(result.returncode == 0, ok, result.stdout + result.stderr)
        return result

    def write_json(self, relative, data):
        path = self.project / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(data), encoding="utf-8")
        return path

    def test_claude_merge_and_remove_preserve_other_settings(self):
        original = {
            "permissions": {"allow": ["Read"]},
            "hooks": {"UserPromptSubmit": [{"matcher": "example", "hooks": [
                {"type": "command", "command": "echo custom"},
            ]}]},
        }
        path = self.write_json(".claude/settings.local.json", original)
        self.installer("install", "claude")
        once = path.read_bytes()
        self.installer("install", "claude")
        self.assertEqual(path.read_bytes(), once)
        settings = json.loads(once)
        self.assertEqual(settings["permissions"], original["permissions"])
        self.assertEqual(len(settings["hooks"]["UserPromptSubmit"]), 2)
        self.assertTrue((self.project / ".claude/rules/ns-egraph.md").is_file())

        self.installer("remove", "claude")
        self.installer("remove", "claude")
        self.assertEqual(json.loads(path.read_bytes()), original)
        self.assertFalse((self.project / ".claude/rules/ns-egraph.md").exists())

    def test_codex_merge_reinstall_and_remove_preserve_project_settings(self):
        original = {
            "description": "Project automation",
            "hooks": {"SessionStart": [{"matcher": "startup", "hooks": [
                {"type": "command", "command": "echo custom"},
            ]}]},
        }
        path = self.write_json(".codex/hooks.json", original)
        agents = self.project / "AGENTS.md"
        agents.write_text("Project instructions\n", encoding="utf-8")
        self.installer("install", "codex")
        installed = path.read_bytes()
        self.installer("install", "codex")
        self.assertEqual(path.read_bytes(), installed)
        hooks = json.loads(installed)["hooks"]
        self.assertEqual(len(hooks["SessionStart"]), 2)
        self.assertEqual(hooks["SessionStart"][0], original["hooks"]["SessionStart"][0])
        skill = self.project / ".agents/skills/ns-egraph/SKILL.md"
        self.assertIn("CODEX_SESSION_ID", skill.read_text(encoding="utf-8"))

        self.installer("remove", "codex")
        self.installer("remove", "codex")
        self.assertEqual(json.loads(path.read_bytes()), original)
        self.assertFalse(skill.exists())
        self.assertEqual(agents.read_text(encoding="utf-8"), "Project instructions\n")

    @unittest.skipUnless(os.name == "posix" and shutil.which("git"), "requires Git and a POSIX shell")
    def test_codex_hooks_run_from_a_repository_subdirectory(self):
        subprocess.run(["git", "init", "-q"], cwd=self.project, check=True)
        self.installer("install", "codex")
        path = self.project / ".codex/hooks.json"
        settings = json.loads(path.read_bytes())
        self.assertEqual(settings, json.loads((ROOT / "integrations/codex/hooks.json").read_bytes()))
        graph = self.project / ".ns-egraph/graphs/greenhouse.json"
        shutil.copyfile(ROOT / "examples/greenhouse.json", graph)
        nested = self.project / "nested"
        nested.mkdir()
        event = {"hook_event_name": "UserPromptSubmit", "session_id": "alpha",
                 "prompt": "Do seedlings recover after watering?"}

        def recall():
            hooks = json.loads(path.read_bytes())["hooks"]
            command = hooks["UserPromptSubmit"][0]["hooks"][0]["command"]
            result = subprocess.run(command, shell=True, cwd=nested, input=json.dumps(event),
                                    text=True, capture_output=True, check=True)
            return json.loads(result.stdout)["hookSpecificOutput"]["additionalContext"]

        self.assertIn("greenhouse.json#q-11", recall())

        self.installer("install", "codex", "--semantic", ok=False)
        self.assertEqual(json.loads(path.read_bytes()), settings)
        python = self.project / ".ns-egraph/tool/.venv/bin/python"
        python.parent.mkdir(parents=True)
        python.symlink_to(sys.executable)
        self.installer("install", "codex", "--semantic")
        for groups in json.loads(path.read_bytes())["hooks"].values():
            self.assertEqual(len(groups), 1)
            command = groups[0]["hooks"][0]["command"]
            self.assertIn(".venv/bin/python", command)
            self.assertIn("--semantic", command)
        self.write_json(".ns-egraph/config.json", {"recall_mode": "excerpt"})
        event["prompt"] = "heat"
        self.assertIn("greenhouse.json#h-5@2", recall())
        self.installer("remove", "codex")
        self.assertFalse(path.exists())
        self.assertTrue(graph.is_file())

    def test_both_hosts_launch_and_remove_independently(self):
        self.installer("install", "claude")
        self.installer("install", "kiro")
        memory = self.project / ".ns-egraph/graphs"
        graph = memory / "greenhouse.json"
        shutil.copyfile(ROOT / "examples/greenhouse.json", graph)
        (self.project / ".ns-egraph" / "config.json").write_text(json.dumps({"recall_mode": "excerpt"}),
                                                                encoding="utf-8")
        settings = json.loads((self.project / ".claude/settings.local.json").read_bytes())
        claude = settings["hooks"]["UserPromptSubmit"][0]["hooks"][0]["command"]
        kiro_path = self.project / ".kiro/hooks/ns-egraph.json"
        kiro = json.loads(kiro_path.read_bytes())["hooks"][0]["action"]["command"]
        event = json.dumps({"hook_event_name": "UserPromptSubmit", "session_id": "test", "prompt": "heat"})
        subdirectory = self.project / "nested"
        subdirectory.mkdir()
        for host, command, cwd in (("claude", claude, subdirectory), ("kiro", kiro, self.project)):
            with self.subTest(host=host):
                result = subprocess.run(command, shell=True, cwd=cwd, input=event, text=True, capture_output=True,
                                        env={**os.environ, "CLAUDE_PROJECT_DIR": str(self.project), "USER_PROMPT": "heat"})
                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertIn("greenhouse.json#h-5@2", result.stdout)

        self.installer("remove", "claude")
        self.assertTrue(kiro_path.is_file())
        self.assertFalse((self.project / ".claude/settings.local.json").exists())
        self.installer("remove", "kiro")
        self.assertFalse(kiro_path.exists())
        self.assertFalse((self.project / ".kiro/steering/ns-egraph.md").exists())
        self.assertEqual(graph.read_bytes(), (ROOT / "examples/greenhouse.json").read_bytes())

    def test_kiro_profile_hooks_and_resource_are_merged_and_removed(self):
        for variant, hooks in (("map", {"userPromptSubmit": [{"command": "echo custom"}]}),
                               ("list", [{"name": "custom", "trigger": "SessionStart",
                                         "action": {"type": "command", "command": "echo custom"}}])):
            with self.subTest(variant=variant):
                profile = f".kiro/agents/{variant}.json"
                original = {"name": variant, "hooks": hooks, "resources": ["file://AGENTS.md"]}
                path = self.write_json(profile, original)
                self.installer("install", "kiro", "--kiro-agent", profile)
                settings = json.loads(path.read_bytes())
                self.assertIn("file://.kiro/steering/ns-egraph.md", settings["resources"])
                installed_hooks = settings["hooks"] if variant == "list" else settings["hooks"]["userPromptSubmit"]
                self.assertIn(".ns-egraph/tool/integrations", json.dumps(installed_hooks))
                self.assertFalse((self.project / ".kiro/hooks/ns-egraph.json").exists())
                once = path.read_bytes()
                self.installer("install", "kiro")
                self.assertEqual(path.read_bytes(), once)
                self.installer("remove", "kiro")
                self.assertEqual(json.loads(path.read_bytes()), original)

    def test_opencode_installs_project_plugin_and_recalls_saved_graph(self):
        unrelated = self.project / ".opencode/plugins/other.js"
        unrelated.parent.mkdir(parents=True)
        unrelated.write_text("// Existing plugin\n", encoding="utf-8")
        self.installer("install", "opencode")
        plugin = self.project / ".opencode/plugins/ns-egraph/index.js"
        installed = plugin.read_bytes()
        self.installer("install", "opencode")
        self.assertEqual(plugin.read_bytes(), installed)

        memory = self.project / ".ns-egraph"
        graph = memory / "graphs/greenhouse.json"
        shutil.copyfile(ROOT / "examples/greenhouse.json", graph)
        self.write_json(".ns-egraph/config.json", {"recall_mode": "excerpt"})
        event = {"session_id": "ses_example", "prompt": "heat"}
        result = subprocess.run(
            [sys.executable, "-B", memory / "tool/integrations", "opencode"],
            input=json.dumps(event), cwd=self.project / ".opencode", text=True, capture_output=True, check=True,
        )
        self.assertIn("greenhouse.json#h-5@2", result.stdout)

        plugin.write_bytes(installed + b"\n// Local edit\n")
        self.assertIn("local edits", self.installer("remove", "opencode", ok=False).stderr)
        plugin.write_bytes(installed)
        self.installer("remove", "opencode")
        self.assertFalse(plugin.exists())
        self.assertEqual(unrelated.read_text(encoding="utf-8"), "// Existing plugin\n")
        self.assertTrue(graph.is_file())

    @unittest.skipUnless(shutil.which("node"), "requires Node.js to run the OpenCode plugin")
    def test_opencode_plugin_checkpoints_turns_and_compaction(self):
        self.installer("install", "opencode")
        graphs = self.project / ".ns-egraph/graphs"
        shutil.copyfile(ROOT / "examples/greenhouse.json", graphs / "greenhouse.json")
        self.write_json(".opencode/package.json", {"type": "module"})
        result = subprocess.run(["node", ROOT / "tests/opencode.mjs"], cwd=self.project,
                                text=True, capture_output=True, timeout=20)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        for session in ("completed", "failed", "interrupted", "compact"):
            with self.subTest(session=session):
                self.assertEqual(read_checkpoint(graphs, session),
                                 {"graph": "greenhouse.json", "next": None, "done": False})
        self.assertFalse((graphs.parent / "sessions/foreign.json").exists())

    def test_remove_refuses_edited_steering_and_keeps_hooks(self):
        self.installer("install", "kiro")
        path = self.project / ".kiro/steering/ns-egraph.md"
        path.write_text("My custom guidance\n")
        result = self.installer("remove", "kiro", ok=False)
        self.assertIn("local edits", result.stderr)
        self.assertEqual(path.read_text(), "My custom guidance\n")
        self.assertTrue((self.project / ".kiro/hooks/ns-egraph.json").is_file())

    def test_install_refuses_unrelated_existing_rule(self):
        path = self.project / ".claude/rules/ns-egraph.md"
        path.parent.mkdir(parents=True)
        path.write_text("My unrelated local rule\n")
        self.installer("install", "claude", ok=False)
        self.assertEqual(path.read_text(), "My unrelated local rule\n")
        self.assertFalse((self.project / ".claude/settings.local.json").exists())

    def test_install_refuses_symlinked_host_paths(self):
        outside = tempfile.TemporaryDirectory(prefix="outside hook ")
        self.addCleanup(outside.cleanup)
        steering = self.project / ".kiro/steering"
        steering.parent.mkdir()
        steering.symlink_to(outside.name, target_is_directory=True)
        result = self.installer("install", "kiro", ok=False)
        self.assertIn("local project path", result.stderr)
        self.assertFalse((self.project / ".kiro/hooks/ns-egraph.json").exists())
        self.assertEqual(list(Path(outside.name).iterdir()), [])

    def test_install_checks_semantic_interpreter_before_registering_hooks(self):
        self.installer("install", "kiro", "--semantic", ok=False)
        hook_path = self.project / ".kiro/hooks/ns-egraph.json"
        self.assertFalse(hook_path.exists())
        relative = ".ns-egraph/tool/.venv/Scripts/python.exe" if os.name == "nt" else ".ns-egraph/tool/.venv/bin/python"
        interpreter = self.project / relative
        interpreter.parent.mkdir(parents=True)
        interpreter.touch()
        self.installer("install", "kiro", "--semantic")
        hooks = json.loads(hook_path.read_bytes())["hooks"]
        self.assertTrue(all(relative in hook["action"]["command"] and "--semantic" in hook["action"]["command"]
                            for hook in hooks))
