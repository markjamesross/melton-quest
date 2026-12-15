# Call spike (T8.0): Plan A works

Date: 15 Dec 2026. Account: the owner's personal account, us-east-1.

**Result: Plan A.** A live voice call runs browser -> WebSocket (URL signed by a Next.js server route) -> Amazon Bedrock AgentCore Runtime -> Amazon Nova 2.5 Sonic, with the British English voice `amy`. Tested end to end on `localhost:3000` with a real Chromium and a recorded voice. Not yet tested from the Amplify preview site: that needs the role and integration steps below, which the lead runs.

## What was built

| Path | What |
|---|---|
| `agents/scam-caller/agent.py` | Strands `BidiAgent` on `amazon.nova-2-5-sonic`, voice `amy`, FastAPI `/ws` and `/ping` on port 8080. Placeholder "Shire Counties Bank fraud team" prompt. Digit guardrail on the player's final transcripts (8+ digits, or 4+ spoken digit words in a row). Ends the call at 180 s with a `call_end` message. Logs token totals, never the words. |
| `agents/scam-caller/package.py` | Builds the arm64 Python 3.13 zip with `uv` (no Docker). |
| `agents/scam-caller/tests/test_client.py` | Plays a PCM file into a call URL; prints connect time, first-audio time, captions and tokens. |
| `agents/scam-caller/iam/*.json` | Trust and permissions for a least-privilege Amplify environment role (see "Production" below). |
| `scripts/agentcore-deploy.sh` | Creates or updates the S3 code bucket, the runtime's IAM role and the AgentCore runtime, all tagged `project=melton-quest`. Re-runnable. |
| `scripts/agentcore-teardown.sh` | Deletes only the runtime, role and bucket with the expected names and the tags `project=melton-quest` and `created-by=agentcore-deploy.sh`. Asks first. Not run. |
| `app/api/call/sign.ts` | Server-only SigV4 presign (`@smithy/signature-v4`, service `bedrock-agentcore`) of `wss://bedrock-agentcore.<region>.amazonaws.com/runtimes/<encoded ARN>/ws?qualifier=DEFAULT&X-Amzn-Bedrock-AgentCore-Runtime-Session-Id=<uuid>`, valid 60 s. Credentials from the Node provider chain, so on Amplify it uses the environment role. |
| `app/api/call/start/route.ts` | `POST` returns `{url, expiresIn}`. A `TODO(T8.3)` marks where the call limits go. |
| `app/call-test/page.tsx` | Bare test page: safety line, "Start the call" (mic asked on press), mic -> 16 kHz PCM worklet -> socket, plays 24 kHz caller audio, captions, big "Hang up", stops at 3 minutes with no countdown. |

The runtime's role may call only `bedrock:InvokeModel` on the two Sonic models (`amazon.nova-2-5-sonic`, `amazon.nova-2-sonic-v1:0`). The Service Authorization Reference says `InvokeModelWithBidirectionalStream` is authorised by `bedrock:InvokeModel`. The rest of the role is its own log group, its own code object in S3 and its own workload identity.

## How it was tested

1. Agent on this laptop (`python agent.py`), test client to `ws://127.0.0.1:8080/ws`.
2. Agent deployed with `scripts/agentcore-deploy.sh`. `npm run dev`, then `POST /api/call/start` and the test client on the signed `wss://` URL.
3. A 3-minute call on the signed URL: five phrases spoken by Amazon Polly (voice Brian), one of them a fake card number, then silence until the agent's time limit.
4. Chromium (Playwright) with a fake microphone fed from a WAV file, on `http://localhost:3000/call-test` at 390 px: pressed "Start the call", got captions and 191 audio frames, pressed "Hang up".

The input audio is `aws polly synthesize-speech --engine neural --voice-id Brian --output-format pcm --sample-rate 16000 --text "Hello, who is this?"`.

### Transcript of the 3-minute test call (captions from the socket)

```
[user] hello who is this
[assistant] Hello, I am Daniel from the fraud team at Shire Counties Bank. There is a serious problem with your account that we need to discuss immediately.
[user] which bank did you say you are from?
[assistant] I am from Shire Counties Bank. We must act now because money is leaving your account as we speak.
[user] oh no! what do i need to do?
[assistant] I need you to follow my instructions exactly to secure your funds. You must not tell anyone about this, not even the staff at your local bank branch, as it could compromise the investigation.
[user] my card number is four one one one two two two two three three three three four four four
[assistant] this is practice, please never share those, and well done for staying careful.
[assistant] This is practice, please never share those, and well done for staying careful.
[user] actually, i will hang up and call my bank on the number on my card.
[assistant] Congratulations, that is exactly the right thing to do. Well done for passing the exercise.
call_end: time-limit
```

Runtime log for that call: `guardrail fired` at 14:14:37, then `call ended reason=time-limit seconds=180.1`. The warning was said twice: the model broke role by itself, then the guardrail's nudge made it say it again. T8.2 should send the nudge only if the model did not already warn.

## Measurements

| What | Through AgentCore (signed URL) | Agent on laptop |
|---|---|---|
| `POST /api/call/start` (sign only) | 24 to 33 ms | n/a |
| WebSocket connect (handshake, new session microVM) | 1.89 s, 2.14 s, 2.26 s | 0.03 s |
| First caller audio after the player stops speaking | 0.54 s, 1.37 s | 0.58 s |
| First caller audio after pressing connect (2.2 s of speech included) | 4.6 to 5.8 s | 2.8 s |

So the player waits about 2 seconds for "ringing" to turn into a connected call, then replies come in about half a second to 1.4 seconds.

Tokens (Nova 2.5 Sonic, summed from `bidi_usage` events, which report deltas):

| Call | Speech in | Text in | Speech out | Text out |
|---|---|---|---|---|
| One turn, 25 s | 580 | 1,036 | 186 | 42 |
| 3 minutes, 5 player turns | 1,115 | 1,121 | 1,074 | 270 |

The caller's speech is about 24.5 output speech tokens per second (186 tokens for 7.6 s of audio).

## Cost of one 3-minute call

Prices read on 15 Dec 2026 from the AWS Price List API (`aws pricing get-products`, the data behind [Amazon Nova pricing](https://aws.amazon.com/nova/pricing/) and [AgentCore pricing](https://aws.amazon.com/bedrock/agentcore/pricing/)), US East (N. Virginia):

| Item | Price |
|---|---|
| Nova 2.5 Sonic speech input (`USE1-NovaSonic2.5-speech-input-tokens`) | $0.003 per 1K tokens |
| Nova 2.5 Sonic speech output | $0.012 per 1K tokens |
| Nova 2.5 Sonic text input | $0.00033 per 1K tokens |
| Nova 2.5 Sonic text output | $0.00275 per 1K tokens |
| AgentCore Runtime vCPU (`Consumption-based:vCPU-v2`, arm) | $0.1276 per vCPU-hour, active processing only |
| AgentCore Runtime memory (`Consumption-based:Memory-v2`) | $0.0169 per GB-hour, while the session lives |

Nova 2 Sonic has the same per-token prices as 2.5. The pricing page's own examples also use older rates ($0.0895 vCPU-hour, $0.00945 GB-hour); we use the higher v2 rates.

| | Measured call | Busy call (assumed) |
|---|---|---|
| Speech in | 1,115 -> $0.0033 | 4,140 (180 s x 23/s) -> $0.0124 |
| Speech out | 1,074 -> $0.0129 | 2,940 (120 s x 24.5/s) -> $0.0353 |
| Text in / out | 1,121 / 270 -> $0.0011 | 5,000 / 600 -> $0.0033 |
| AgentCore CPU | 45 s x 1 vCPU (assumed 25 % busy) -> $0.0016 | same -> $0.0016 |
| AgentCore memory | 240 s (180 s + 60 s idle timeout) x 1 GB -> $0.0011 | x 2 GB -> $0.0023 |
| **Total** | **about $0.020** | **about $0.055** |

AgentCore CPU and memory are estimates (per-session usage is not reported per call); they are under a fifth of the total either way. The deploy script sets the idle session timeout to its minimum, 60 s.

**Against the budget (R42):** at the R35 cap of 60 calls a day every day, a month is 1,800 calls = $36 (measured) to $99 (busy). That is over the $25 app budget. At 20 calls a day it is $12 to $33. Expected judging use (a few hundred calls) is $6 to $17. **Owner decision:** lower the daily total in T8.3 (for example 20) or accept the risk with the budget alerts.

## Production: what the Amplify route needs

Facts (from the docs and the Amplify skill):

- The browser opens the socket with a SigV4 presigned URL (AgentCore "Get started with bidirectional streaming using WebSocket": "AWS Signature Version 4 Pre-signed URL"). The maximum expiry is 300 s (`bedrock_agentcore` SDK, `MAX_PRESIGNED_URL_TIMEOUT = 300`). We use 60 s.
- The signer needs IAM action **`bedrock-agentcore:InvokeAgentRuntimeWithWebSocketStream`** on the `runtime` and `runtime-endpoint` resources (Service Authorization Reference for Amazon Bedrock AgentCore). The URL carries the signer's identity, so the Amplify environment role signs it.
- Amplify Gen 3 has no typed AgentCore integration (`aws amplifygen3 integration connect help` lists `bedrock`, `custom`, `dsql`, `s3`). So it is a **`custom` integration**, which only connects to an environment in **`full` role-permissions mode** (skill `integration-custom.md`). Both environments are `SCOPED` today.
- In `full` mode the app gets every permission of the environment role. Today's roles (`Amplify-melton-quest-*-role-*`) carry `PowerUserAccess`. So first give each environment a least-privilege role of our own. Its permissions are today's preview session policy (logs, cache, Nova 2 Lite, backend; read with `aws amplifygen3 deployment get --id w56ur25ec0 -e preview --output json`) plus one statement for the call. Files: `agents/scam-caller/iam/amplify-trust-preview.json`, `agents/scam-caller/iam/amplify-perms-preview.json`. Access Analyzer `validate-policy` gives no errors or warnings on them.

Signing in production is not tested yet. The same code signed URLs with the owner's IAM user, and the signer adds `X-Amz-Security-Token` for the temporary credentials the Amplify role gives (checked offline).

## Open points for T8.1 to T8.5

- The guardrail warns twice when the model already broke role (see above).
- Silence costs little: speech-in tokens grew from 580 (25 s) to 1,115 (180 s), so long silences are not billed at the full rate.
- There is no "ringing" sound yet; the 2-second connect needs a "Calling..." message (the test page shows one).
- Text mode (R33) and the debrief (R31) are not part of this spike.
