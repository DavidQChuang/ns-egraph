"""Return recall context for an OpenCode prompt."""

from pathlib import Path

from integrations.hooks import prompt_context


def context(directory: Path, event: dict, *, semantic: bool = False) -> str:
    session = event.get("session_id")
    if not isinstance(session, str) or not session:
        return ""
    return prompt_context(directory, event.get("prompt", ""), session, semantic=semantic, dedupe=True)
