"""Test client: feeds a pre-recorded 16 kHz mono 16-bit PCM file to a call URL and reports
connect time, first-audio latency, captions and token usage.

  CALL_ID=bank-safe-account uv run --no-project --with websockets python tests/test_client.py <ws-url> <hello.pcm> [seconds]

Make the PCM with Amazon Polly, e.g.
  aws polly synthesize-speech --engine neural --voice-id Brian --output-format pcm \
    --sample-rate 16000 --text "Hello, who is this?" hello.pcm
"""

import asyncio
import base64
import json
import os
import sys
import time

import websockets

CHUNK = 2048  # 64 ms at 16 kHz, 16-bit mono


async def main(url: str, pcm_path: str, listen_seconds: float) -> None:
    pcm = open(pcm_path, "rb").read()
    t0 = time.monotonic()
    audio_bytes, first_audio, captions, usage = 0, None, [], []
    sent_end = None
    seen: dict = {}
    async with websockets.connect(url, max_size=None) as ws:
        connect = time.monotonic() - t0
        print(f"connect: {connect:.2f}s")
        await ws.send(json.dumps({"type": "start", "callId": os.environ.get("CALL_ID", "bank-safe-account")}))

        async def sender() -> None:
            nonlocal sent_end
            silence = b"\x00" * CHUNK
            offset = 0
            while time.monotonic() - t0 < listen_seconds:
                chunk = pcm[offset : offset + CHUNK] if offset < len(pcm) else silence
                if offset >= len(pcm) and sent_end is None:
                    sent_end = time.monotonic()
                offset += CHUNK
                chunk = chunk.ljust(CHUNK, b"\x00")
                try:
                    await ws.send(json.dumps({"type": "audio", "audio": base64.b64encode(chunk).decode()}))
                except websockets.ConnectionClosed:
                    return  # the agent ended the call (3-minute limit)
                await asyncio.sleep(0.064)
            await ws.close()

        task = asyncio.create_task(sender())
        try:
            async for raw in ws:
                event = json.loads(raw)
                kind = event.get("type")
                seen[kind] = seen.get(kind, 0) + 1
                if kind == "bidi_audio_delta":
                    audio_bytes += len(base64.b64decode(event["audio"]))
                    if first_audio is None:
                        first_audio = time.monotonic() - t0
                        print(f"first audio: {first_audio:.2f}s after connect")
                elif kind == "bidi_transcript_block":
                    captions.append((event.get("role"), event.get("transcript")))
                    print(f"[{event.get('role')}] {event.get('transcript')}")
                elif kind == "bidi_usage":
                    usage.append(event)
                elif kind == "call_end":
                    print("call_end:", event.get("reason"))
        except websockets.ConnectionClosed:
            pass
        await task
    print(f"audio received: {audio_bytes / 2 / 24000:.1f}s (24 kHz)")
    if sent_end and first_audio is not None:
        print(f"first audio after end of player speech: {first_audio - (sent_end - t0):.2f}s")
    print("event types:", seen)
    print("usage events:", len(usage))
    total: dict = {}
    for u in usage:
        for side in ("input_token_details", "output_token_details"):
            for k, v in (u.get(side) or {}).items():
                key = f"{side.split('_')[0]}_{k}"
                total[key] = total.get(key, 0) + int(v or 0)
    print("tokens:", json.dumps(total))


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 25))
