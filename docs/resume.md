# Resume runbook: Amplify Basic plan limits

Plan: Amplify Basic (free), us-east-1, app `melton-quest`. Use AWS CLI 2.43 or newer for `amplifygen3` (for example `~/.local/bin/aws`). Checked 2026-12-14.

## What the Basic plan allows

| Item | Basic allowance (per month) | Notes |
|---|---|---|
| Hosting compute, builds and server rendering | 5 vCPU-hours | Shared pool, builds and server renders together |
| Hosting compute memory | 400 GB-hours | Same pool |
| Backend compute | 100 BCU-hours per backend | Not shared between backends. A BCU is about 2 GiB of memory with matching CPU. Awake minimum is 0.5 BCU, so about 200 awake hours. |
| Database storage | 1 GB-month per backend | |
| Data transfer | 100 GB | |
| CDN requests | 1 million | Bot traffic that reaches the app counts. Requests AWS WAF blocks do not. |
| Apps, backends | 25 apps, 2 backends, 10 concurrent backend branches | |

Source: [Amplify pricing, "Allowances and limits"](https://aws.amazon.com/amplify/pricing/) and its FAQ. Basic is $0 and "you are never billed for Amplify on Basic". Other services (Bedrock, Amazon Location) bill at their own rates. Amplify warns at 50%, 80% and 100% of an allowance (pricing FAQ).

## What happens at a limit

Basic has no overages. The resource pauses until next month (pricing FAQ).

| Limit reached | Effect | Visitor sees |
|---|---|---|
| Hosting compute (vCPU or memory hours) | Server-rendered pages and server routes stop working. Cached static pages keep serving. | Error pages on dynamic routes, including Photo Check. Cached pages still load. |
| Backend compute (100 BCU-hours) | Backend is paused. Database, data API and sign-in return errors. | Anything that reads or writes the database fails (usage counters). |
| Data transfer or CDN requests | Content delivery pauses. | The whole site stops serving until next month. |
| Backend unused for 7 days | Service pauses the whole backend, every branch. Data is kept. | First database call fails until resumed. |
| Database reaches 1 GB | Backend paused. | As backend paused. |

The "7 days unused" rule comes from the Amplify skill reference `backend-environments.md`. Judging could land after a quiet week, so resume or send a request before the evaluation window (see Prevention).

## How to detect it

Run these. They are read-only.

```bash
aws amplifygen3 app get --app melton-quest
aws amplifygen3 app get --app melton-quest --output json --query 'Backend.{Status:Status,BcuHours:DatabaseUsage.MonthlyBackendCapacityUnitHours,LastUsed:DatabaseUsage.LastUsedAt}'
aws amplifygen3 branch get --name source-upload -e production     # status, storage, BCU-hours this month
curl -s -o /dev/null -w '%{http_code}\n' https://melton-quest.amplify.app/
```

- `Backend.Status` is `READY` when healthy. `PAUSING`, `PAUSED`, `RESUMING` and `DELETING` are the other states.
- `BCU-hours this month` close to 100 means the backend is about to pause for the month. Alert at 80.
- Database errors in logs: `Cannot connect to the database ... its backend is PAUSED` means a resume is needed.
- Hosting and delivery limits have no CLI status. Check the Amplify console plan usage page and the 50/80/100% emails sent to the account email.

Logs: `aws amplifygen3 logs help` lists the options.

## How to resume

Backend paused for idleness:

```bash
aws amplifygen3 backend resume --app melton-quest
aws amplifygen3 app get --app melton-quest      # repeat until Backend Status is READY
```

Resume runs in the background. If a pause is still finishing, the command prints `(status: PAUSING)` and the resume starts after it completes. Resuming a backend that is already running is an error, not a no-op.

Backend paused for BCU-hours:

- `backend resume` is refused until the hours reset on the 1st of the next month (UTC), or the plan is upgraded. Nothing resumes it by itself, so run `backend resume` on the 1st. Check `BCU-hours this month` before retrying.
- Choices: wait, upgrade (paid, breaks the "Basic only" rule), or delete an unused branch (`branch delete` destroys that branch's data, so only with the owner's go-ahead).

Backend paused for storage:

- Cannot be resumed while over 1 GB. Delete the branch or upgrade.

Hosting compute or delivery paused:

- No resume command. The service lifts the pause when the month rolls over. The pricing page says the resource pauses "until next month". The exact reset time is not documented, so treat the 1st (UTC) as the expectation and unverified.
- Upgrading is the only same-day fix, and the competition rules forbid a paid plan. Decide with the owner.

## Prevention (keep far below allowances)

- Send one request to the backend at least every 5 days (7-day idle pause), plus one just before judging. Do this with a tiny scheduled call from outside the app, because the app has no scheduler.
- Cache or pre-render pages. Content is fixed data, so most pages should be static.
- Keep the daily AI cap low so server compute stays small.
- Rate-limit bots. Do not block AI crawlers (competition rule).
- Do not run extra builds without need: builds use the same 5 vCPU-hour pool.
