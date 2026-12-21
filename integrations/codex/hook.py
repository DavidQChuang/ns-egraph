"""Translate Codex command hooks to session-scoped graph recall."""

import json
from pathlib import Path

from integrations.hooks import (
    SAFE_SESSION, Injection, auto_checkpoint, checkpoint_context, log_event,
    mark_started, prompt_context, reset_shown, run_hook,
)


def context(directory: Path, event: dict, *, semantic: bool = False) -> str:
    session = event.get("session_id")
    if not isinstance(session, str) or not SAFE_SESSION.fullmatch(session):
        return ""

    name = event.get("hook_event_name")
    result = Injection()
    try:
        if name == "SessionStart":
            mark_started(directory, session)
            reset_shown(directory, session)
            # Codex delivers post-compaction context through SessionStart.
            if event.get("source") in ("resume", "compact"):
                result = checkpoint_context(directory, session)
        elif name == "UserPromptSubmit":
            result = prompt_context(directory, event.get("prompt"), session, semantic=semantic, dedupe=True)
        elif name in ("PreCompact", "Stop"):
            auto_checkpoint(directory, session)
            result = Injection(method="checkpoint")
    finally:
        log_event(directory, event, result, session)

    if not result:
        return ""
    return json.dumps({"hookSpecificOutput": {"hookEventName": name, "additionalContext": result}})


if __name__ == "__main__":
    raise SystemExit(run_hook(context))
