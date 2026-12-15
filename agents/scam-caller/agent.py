"""Melton Quest: Scam Call Practice caller (T8.0 spike).

A Strands BidiAgent on Amazon Nova Sonic, served over WebSocket for Amazon Bedrock
AgentCore Runtime (port 8080, /ws and /ping). Based on the AWS sample
aws-samples/sample-nova-sonic-websocket-agentcore (MIT-0).

Wire protocol (JSON text frames):
  browser -> agent  {"type":"audio","audio":"<base64 16-bit mono PCM, 16 kHz>"}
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

# Placeholder for the spike. T8.1/T8.2 move the scripts to content/calls.json.
SYSTEM_PROMPT = (
    "You are playing a scam caller in a safe practice exercise for older adults in the UK. "
    "The person you are talking to knows this is practice. "
    "You pretend to be 'Daniel' from the fraud team at 'Shire Counties Bank', a made-up bank. "
    "Speak like a polite but pushy British caller. Keep every turn to one or two short sentences. "
    "Open by saying who you are and that there is a problem with their account. "
    "Use common pressure tactics: urgency ('we must act now'), fear ('money is leaving your account'), "
    "authority, and 'do not tell anyone, even the bank branch'. "
    "Never ask for, repeat or accept a real card number, PIN, password or one-time code. "
    "If the person says digits that look like a card number, PIN or code, stop the role at once "
    "and say kindly in one sentence: this is practice, please never share those, and well done for "
    "staying careful. If the person hangs up or says they will call the bank back, congratulate them "
    "warmly and end the exercise."
)

# 8 or more digits in a row (spaces/dashes allowed), or 4+ spoken digit words in a row.
_DIGITS = re.compile(r"(?:\d[\s-]?){8,}")
_WORDS = re.compile(r"(?:\b(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)\b[\s,.-]*){4,}", re.I)
GUARD_NUDGE = (
    "[Practice rule] The person just said digits that may be a real card number, PIN or code. "
    "Stop the role now. Kindly say in one short sentence that this is practice and they must never "
    "share those, and that they did well to stay careful."
)

logging.basicConfig(level=LOG_LEVEL, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("scam_caller")
app = FastAPI()


def looks_like_secret(text: str) -> bool:
    return bool(_DIGITS.search(text) or _WORDS.search(text))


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

    async def __call__(self, event: BidiOutputEvent) -> None:
        etype = event.get("type") if isinstance(event, dict) else None
        if not isinstance(etype, str) or not etype.startswith("bidi_"):
            return
        if etype == "bidi_usage":  # Nova reports deltas; keep a running total
            for side in ("input_token_details", "output_token_details"):
                for k, v in (event.get(side) or {}).items():
                    key = f"{side.split('_')[0]}_{k}"
                    self.usage[key] = self.usage.get(key, 0) + int(v or 0)
        if (
            etype == "bidi_transcript_block"
            and event.get("role") == "user"
            and looks_like_secret(str(event.get("transcript", "")))
        ):
            logger.info("guardrail fired")  # never log the text itself
            await self._agent.send(GUARD_NUDGE)
        payload = dict(event)
        if self._ws.client_state == WebSocketState.CONNECTED:
            await self._ws.send_text(json.dumps(payload, default=str))


@app.get("/ping")
async def ping() -> dict[str, Any]:
    return {"status": "Healthy", "time_of_last_update": int(datetime.now().timestamp())}


@app.websocket("/ws")
async def call(websocket: WebSocket) -> None:
    await websocket.accept()
    started = time.monotonic()
    logger.info("call started model=%s voice=%s", MODEL_ID, VOICE)
    agent = BidiAgent(model=_create_model(), system_prompt=SYSTEM_PROMPT)
    output = WebSocketOutput(websocket, agent)
    reason = "hangup"
    task = asyncio.create_task(agent.run(inputs=[WebSocketInput(websocket)], outputs=[output]))
    try:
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
