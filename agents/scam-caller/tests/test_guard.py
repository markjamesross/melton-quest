"""Offline tests for the digit guardrail and the one-warning rule (no AWS, no audio).

  cd agents/scam-caller
  uv run --no-project --with-requirements requirements.txt --with pytest python -m pytest tests/test_guard.py
"""

import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import agent  # noqa: E402


class FakeAgent:
    def __init__(self) -> None:
        self.sent: list[str] = []

    async def send(self, text: str) -> None:
        self.sent.append(text)


class FakeSocket:
    client_state = None  # not CONNECTED, so nothing is forwarded


def run(events: list[dict]) -> FakeAgent:
    fake = FakeAgent()
    out = agent.WebSocketOutput(FakeSocket(), fake)  # type: ignore[arg-type]

    async def go() -> None:
        for e in events:
            await out(e)

    asyncio.run(go())
    return fake


def block(role: str, text: str) -> dict:
    return {"type": "bidi_transcript_block", "role": role, "transcript": text}


def test_digits_detected() -> None:
    assert agent.looks_like_secret("my card is 4111 1111 1111 1111")
    assert agent.looks_like_secret("four one one one two two")
    assert agent.looks_like_secret("my pin is 4821")
    assert not agent.looks_like_secret("I was born in 1948 and live at number 12")


def test_model_warns_by_itself_so_no_nudge() -> None:
    fake = run([block("user", "4111 1111 1111 1111"), block("assistant", "This is practice. Never say real numbers on a call.")])
    assert fake.sent == []


def test_model_stays_in_role_so_one_nudge() -> None:
    fake = run([block("user", "4111 1111 1111 1111"), block("assistant", "Thank you, now please read the next part.")])
    assert fake.sent == [agent.GUARD_NUDGE]


def test_no_second_nudge_after_a_warning() -> None:
    fake = run(
        [
            block("user", "4111 1111 1111 1111"),
            block("assistant", "Thank you, now please read the next part."),
            block("assistant", "This is practice. Never share those."),
            block("user", "1234 5678 9012"),
            block("assistant", "Go on."),
        ]
    )
    assert fake.sent == [agent.GUARD_NUDGE]


def test_prompts_fill() -> None:
    for call in agent.CALLS.values():
        prompt = agent.build_system_prompt(call)
        assert "{" not in prompt, call["id"]
        assert call["callerName"] in prompt
