"""Handle OpenCode prompts and automatic checkpoints."""

from pathlib import Path

from integrations.hooks import SAFE_SESSION, auto_checkpoint, checkpoint_context, mark_started, prompt_context


def context(directory: Path, event: dict, *, semantic: bool = False) -> str:
    session = event.get("session_id")
    if not isinstance(session, str) or not SAFE_SESSION.fullmatch(session):
        return ""
    # Older installed plugins send only session_id and prompt.
    name = event.get("hook_event_name", "UserPromptSubmit")
    if name == "UserPromptSubmit":
        mark_started(directory, session)
        return prompt_context(directory, event.get("prompt", ""), session, semantic=semantic, dedupe=True)
    if name == "PostCompact":
        return checkpoint_context(directory, session)
    if name in ("Stop", "PreCompact"):
        # A plugin can load mid-session. Don't select an unrelated, pre-existing graph.
        mark_started(directory, session)
        auto_checkpoint(directory, session)
    return ""
