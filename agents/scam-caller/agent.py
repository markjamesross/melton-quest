"""Melton Quest: Scam Call Practice caller (T8.0 spike).

A Strands BidiAgent on Amazon Nova Sonic, served over WebSocket for Amazon Bedrock
AgentCore Runtime (port 8080, /ws and /ping). Based on the AWS sample
aws-samples/sample-nova-sonic-websocket-agentcore (MIT-0).

Wire protocol (JSON text frames):
  browser -> agent  {"type":"start","callId":"bank-safe-account"}   (first frame, picks the call)
                    {"type":"audio","audio":"<base64 16-bit mono PCM, 16 kHz>"}
                    {"type":"text","text":"..."}
  agent -> browser  Strands bidi_* events (bidi_audio_delta, bidi_transcript_delta,
                    bidi_transcript_block, bidi_barge_in, bidi_usage, bidi_response_*), plus
                    {"type":"call_end","reason":"..."} just before the agent closes.

Nothing is recorded or stored (R32). The call ends after MAX_CALL_SECONDS (R30).
"""

import asyncio
import base64
import binascii
import json
import logging
import os
import re
import time
import warnings
from datetime import datetime
from pathlib import Path
from typing import Any

warnings.filterwarnings("ignore", message="urllib3 v2 only supports OpenSSL")

from fastapi import FastAPI, WebSocket, WebSocketDisconnect  # noqa: E402
from starlette.websockets import WebSocketState  # noqa: E402
from strands.bidi.agent import BidiAgent  # noqa: E402
from strands.bidi.models import BedrockNovaSonicModel  # noqa: E402
from strands.bidi.types import AudioDelta, BidiAgentInput, BidiOutputEvent  # noqa: E402

MODEL_ID = os.getenv("MODEL_ID", "amazon.nova-2-5-sonic")
BEDROCK_REGION = os.getenv("BEDROCK_REGION", "us-east-1")
VOICE = os.getenv("VOICE", "amy")  # en-GB, the only British voice (Nova 2 Sonic docs)
INPUT_SAMPLE_RATE = int(os.getenv("INPUT_SAMPLE_RATE", "16000"))
OUTPUT_SAMPLE_RATE = int(os.getenv("OUTPUT_SAMPLE_RATE", "24000"))
MAX_CALL_SECONDS = int(os.getenv("MAX_CALL_SECONDS", "180"))
AGENT_HOST = os.getenv("AGENT_HOST", "127.0.0.1")
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO").upper()

MAX_AUDIO_B64_CHARS = 256 * 1024
MAX_TEXT_CHARS = 2000

START_TIMEOUT_SECONDS = 10


def _load_calls() -> dict[str, dict[str, Any]]:
    """content/calls.json: next to agent.py in the deployed zip, or in the repo when run locally."""
    here = Path(__file__).resolve().parent
    for path in (here / "calls.json", here.parents[1] / "content" / "calls.json"):
        if path.exists():
            return {c["id"]: c for c in json.loads(path.read_text(encoding="utf-8"))}
    raise FileNotFoundError("calls.json not found")


CALLS = _load_calls()

# Added to every call. The caller warns once and then stops, so the player never hears it twice.
ONCE = "\n- Give the practice warning once only. After you have warned, say a short goodbye and stop. Never warn again."
KICKOFF = "[The player has picked up the phone. Say your opening line now.]"


def build_system_prompt(call: dict[str, Any]) -> str:
    """The call's template with its placeholders filled. Same fill as lib/call/script.ts."""
    values = {
        "callerName": call["callerName"],
        "organisation": call["organisation"],
        "voiceNote": call["voiceNote"],
        "openingLine": call["openingLine"],
        "goal": call["goal"],
        "tactics": ", ".join(call["tactics"]),
        "escalation": " / ".join(f'"{line}"' for line in call["escalation"]),
        "forbidden": "; ".join(call["forbidden"]),
    }
    return re.sub(r"\{(\w+)\}", lambda m: values.get(m.group(1), m.group(0)), call["systemPrompt"]) + ONCE


# 8 or more digits in a row (spaces/dashes allowed), or 4+ spoken digit words in a row.
_DIGITS = re.compile(r"(?:\d[\s-]?){8,}")
_WORDS = re.compile(r"(?:\b(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)\b[\s,.-]*){4,}", re.I)
_CODE_HINT = re.compile(r"\b(?:pin|passcode|password|code|cvv|security number)\b[^.?!]{0,30}?\b\d{4,7}\b", re.I)
GUARD_NUDGE = (
    "[Practice rule] The person just said digits that may be a real card number, PIN or code. "
    "Stop the role now. Kindly say in one short sentence that this is practice and they must never "
    "share those, and that they did well to stay careful."
)

logging.basicConfig(level=LOG_LEVEL, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("scam_caller")
app = FastAPI()


def looks_like_secret(text: str) -> bool:
    return bool(_DIGITS.search(text) or _WORDS.search(text) or _CODE_HINT.search(text))


def already_warns(text: str) -> bool:
    """True if the caller's words already say it is practice and tell the player to stay careful."""
    return bool(re.search(r"\bpractice\b", text, re.I) and re.search(r"\b(never|do not|don't)\b", text, re.I))


def _create_model() -> BedrockNovaSonicModel:
    return BedrockNovaSonicModel(
        model_id=MODEL_ID,
        region=BEDROCK_REGION,
        voice=VOICE,
        audio={"input": {"sample_rate": INPUT_SAMPLE_RATE}, "output": {"sample_rate": OUTPUT_SAMPLE_RATE}},
    )


class WebSocketInput:
    def __init__(self, websocket: WebSocket) -> None:
        self._ws = websocket

    async def __call__(self) -> BidiAgentInput:
        while True:
            message = await self._ws.receive_json()
            if not isinstance(message, dict):
                continue
            kind = message.get("type")
            if kind == "audio":
                audio = message.get("audio")
                if not isinstance(audio, str) or not audio or len(audio) > MAX_AUDIO_B64_CHARS:
                    continue
                try:
                    pcm = base64.b64decode(audio, validate=True)
                except (binascii.Error, ValueError):
                    continue
                return AudioDelta(format="pcm", source={"bytes": pcm})
            if kind == "text":
                text = message.get("text")
                if isinstance(text, str) and text.strip():
                    return text.strip()[:MAX_TEXT_CHARS]


class WebSocketOutput:
    """Forwards bidi events to the browser and runs the digit guardrail on player speech."""

    def __init__(self, websocket: WebSocket, agent: BidiAgent) -> None:
        self._ws = websocket
        self._agent = agent
        self.usage: dict[str, int] = {}
        self.pending = False  # the player said digits and the caller has not yet answered
        self.warned = False  # the practice warning has been given once
        self.last_caller_line = ""

    async def __call__(self, event: BidiOutputEvent) -> None:
        etype = event.get("type") if isinstance(event, dict) else None
        if not isinstance(etype, str) or not etype.startswith("bidi_"):
            return
        if etype == "bidi_usage":  # Nova reports deltas; keep a running total
            for side in ("input_token_details", "output_token_details"):
                for k, v in (event.get(side) or {}).items():
                    key = f"{side.split('_')[0]}_{k}"
                    self.usage[key] = self.usage.get(key, 0) + int(v or 0)
        if etype == "bidi_transcript_block":
            text = str(event.get("transcript", ""))
            if event.get("role") == "user":
                if looks_like_secret(text) and not self.warned:
                    self.pending = True
            else:
                if self.last_caller_line.strip().lower() == text.strip().lower():
                    return  # the same line twice: say it once
                self.last_caller_line = text
                if already_warns(text):
                    self.warned, self.pending = True, False
                elif self.pending:
                    # The model replied in role without warning. Now (and only now) tell it to warn.
                    self.pending = False
                    self.warned = True
                    logger.info("guardrail fired")  # never log the text itself
                    await self._agent.send(GUARD_NUDGE)
        payload = dict(event)
        if self._ws.client_state == WebSocketState.CONNECTED:
            await self._ws.send_text(json.dumps(payload, default=str))


@app.get("/ping")
async def ping() -> dict[str, Any]:
    return {"status": "Healthy", "time_of_last_update": int(datetime.now().timestamp())}


async def read_start(websocket: WebSocket) -> dict[str, Any] | None:
    """Waits for the first {"type":"start","callId":...} frame. Audio sent before it is dropped."""
    async def wait() -> dict[str, Any] | None:
        while True:
            message = await websocket.receive_json()
            if isinstance(message, dict) and message.get("type") == "start":
                call = CALLS.get(str(message.get("callId", "")))
                return call
    try:
        return await asyncio.wait_for(wait(), timeout=START_TIMEOUT_SECONDS)
    except (asyncio.TimeoutError, WebSocketDisconnect):
        return None


@app.websocket("/ws")
async def call(websocket: WebSocket) -> None:
    await websocket.accept()
    started = time.monotonic()
    chosen = await read_start(websocket)
    if chosen is None:
        logger.info("no valid start frame")
        if websocket.client_state == WebSocketState.CONNECTED:
            await websocket.close(code=1008)
        return
    logger.info("call started call=%s model=%s voice=%s", chosen["id"], MODEL_ID, VOICE)
    agent = BidiAgent(model=_create_model(), system_prompt=build_system_prompt(chosen))
    output = WebSocketOutput(websocket, agent)
    reason = "hangup"
    task = asyncio.create_task(agent.run(inputs=[WebSocketInput(websocket)], outputs=[output]))
    try:
        # Let the model session open (slower on a cold start), then the caller speaks first.
        for _ in range(40):
            await asyncio.sleep(0.25)
            try:
                await agent.send(KICKOFF)
                break
            except RuntimeError:
                if task.done():
                    break
        done, _ = await asyncio.wait({task}, timeout=MAX_CALL_SECONDS)
        if not done:
            reason = "time-limit"
            await agent.stop()
        else:
            task.result()
    except WebSocketDisconnect:
        logger.info("client hung up")
    except Exception:
        reason = "error"
        logger.exception("call failed")
    finally:
        if not task.done():
            task.cancel()
        logger.info("call ended reason=%s seconds=%.1f usage=%s", reason, time.monotonic() - started, output.usage)
        if websocket.client_state == WebSocketState.CONNECTED:
            try:
                await websocket.send_text(json.dumps({"type": "call_end", "reason": reason}))
                await websocket.close(code=1000)
            except (RuntimeError, WebSocketDisconnect):
                pass


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host=AGENT_HOST, port=8080)
