# Costs

## Budgets

Set up in T0.8 on 2026-12-14, in the owner's personal account (default profile, us-east-1). Proof: `docs/proof/t0-8-budgets.txt`.

### Account budgets

| Budget | Monthly limit | Email alerts at actual spend |
|---|---|---|
| `melton-acct-alerts-1` | $500 | $50, $100, $150, $200, $250 |
| `melton-acct-alerts-2` | $500 | $300, $350, $400, $450, $500 |

A budget allows at most 5 notifications, so two budgets cover $50 steps up to $500. Each alert is `ACTUAL`, `GREATER_THAN`, with an absolute dollar threshold. These budgets exclude credits, so the alerts count gross spend, not spend after credits. Both cover the whole account, not just this app.

### App budgets

| Budget | Filter | Limit | Alerts |
|---|---|---|---|
| `melton-quest-app` | Cost allocation tag `project=melton-quest` | $25 | $10, $25 actual |
| `melton-quest-app-services` | Services: AWS Amplify, Amazon Bedrock, Amazon Bedrock AgentCore, Amazon Location Service | $25 | $10, $25 actual |

A budget cannot combine a tag filter and a service filter with OR, so there are two. The services budget is the safety net:

- The tag `project` was **Inactive** as a cost allocation tag. It was activated on 2026-12-14 with `aws ce update-cost-allocation-tags-status`. It applies to costs from now on only, and can take up to 24 hours to show in Billing.
- Amplify Gen 3 (`amplifygen3`) has no tag option, so Amplify app resources probably do not carry the tag. Bedrock and Location costs only carry it if those resources or calls are tagged.
- The Amplify service name in billing is `AWS Amplify`. Gen 3 has not billed anything yet, so the exact name is unverified. Basic plan Amplify usage is free anyway, so the budget mainly catches Bedrock, AgentCore and Location.
- `Amazon Bedrock AgentCore` was added to the filter on 2026-12-16. It bills as its own service, separate from `Amazon Bedrock`, and the measured spend below shows live voice calls are the largest cost. Before this, the budget did not count them. At the time of the change the budget showed $8.81 actual (it showed $3.84 without AgentCore). Name, limit, time unit, cost types and both alerts ($10 and $25 actual, by email) are unchanged. The exact string comes from `aws ce get-dimension-values --dimension SERVICE --search-string AgentCore`.

### Email

All alerts go to the owner's email address (kept out of this public repo). This is the IAM user name of the account, and it is an assumption. To change it, edit each notification's subscriber in the Budgets console, or use `aws budgets update-subscriber`. The address receives no alert until the owner confirms it is correct.

### Existing budgets (untouched)

`1000 Billing Alert` ($500, alert at 100) and `My Monthly Cost Budget` ($20) existed before and were not changed.

### Price of budgets

Monitoring and notifications are free. Only budgets with actions (automatic IAM, SCP or resource changes) are charged: the first two action-enabled budgets per month are free, then $0.10 a day each ([AWS Budgets pricing](https://aws.amazon.com/aws-cost-management/aws-budgets/pricing/)). These budgets have no actions, so they cost $0.

### Limits

Budgets alert late. Cost data updates up to three times a day, so a spend spike can pass a threshold hours before the email. The app's daily cap is the real limit.

## Map tiles

Service: Amazon Location Service, Maps (v2, API key, Standard style), region us-east-1.

Prices read on 14 Dec 2026 from the AWS pricing page data (https://aws.amazon.com/location/pricing/, the "Maps" table, US East (N. Virginia)):

| Item | Price |
|---|---|
| Dynamic map tiles (Standard style, default provider) | $0.00004 per tile = **$0.04 per 1,000 tiles** |
| Open Data dynamic map tiles (OpenStreetMap-based style) | $0.000035 per tile = $0.035 per 1,000 tiles |
| Static map images | $0.0005 each = $0.50 per 1,000 images |

Free tier: AWS Free Tier credits for new accounts (up to $200, from 15 July 2025). Check the personal account's plan before relying on it. We assume none.

### Estimate for about 2,000 map views during judging

Assumption (not measured yet): one view of the Pie Trail loads and pans about 30 vector tiles (a 15 zoom map at desktop size loads roughly 12 to 20, plus some panning and zooming).

- 2,000 views x 30 tiles = 60,000 tiles
- 60,000 x $0.00004 = **about $2.40**
- Pessimistic case, 100 tiles per view: 200,000 tiles = $8.00

Style, sprite and font requests are not listed as separate billed items on the pricing page. We treat them as free but have not confirmed it on a bill.

To measure: open `/trail-test` with the browser network tab and count requests to `maps.geo.us-east-1.amazonaws.com/v2/tiles`.

## Scam Call Practice

Measured in the T8.0 spike on 15 Dec 2026. Full method and sources: `docs/call-spike.md`.

Services: Amazon Bedrock AgentCore Runtime (holds the call) and Amazon Nova 2.5 Sonic (the caller's voice), us-east-1. Prices from the AWS Price List API, US East (N. Virginia):

| Item | Price |
|---|---|
| Nova 2.5 Sonic speech input / output | $0.003 / $0.012 per 1K tokens |
| Nova 2.5 Sonic text input / output | $0.00033 / $0.00275 per 1K tokens |
| AgentCore Runtime vCPU (active processing only) | $0.1276 per vCPU-hour |
| AgentCore Runtime memory (while the session lives) | $0.0169 per GB-hour |

| Call | Cost |
|---|---|
| Measured 3-minute test call (1,115 speech in, 1,074 speech out, 1,121 text in, 270 text out tokens) | about $0.020 |
| Busy 3-minute call (both sides talking all the time, assumed) | about $0.055 |

Nothing is billed while no call runs. The S3 code zip (32 MB) costs under $0.001 a month.

Each call also gets a debrief from Nova 2 Lite (about $0.001). A typed call (R33) uses Nova 2 Lite only: about $0.006 for 12 turns. Nova 2 Lite: $0.00033 / $0.00275 per 1K tokens in / out.

**Daily total lowered to 20 (R35, T8.3).** At 60 calls a day the month was $36 to $99, over the $25 app budget alert. At 20 a day: $13 (measured) to $34 (every call busy, voice), usually less because typed calls are cheaper. A few hundred calls during judging: $6 to $17. Limits: 3 calls per visitor per day, 20 a day in total (`take_quota` key `call`); text turns and debriefs share a second counter (`call-turn`, 80 per visitor, 800 a day).

## First measured spend (2026-12-16)

Read on 2026-12-16 with `aws budgets describe-budgets` and `aws ce get-cost-and-usage` (2026-12-01 to 2026-12-17, grouped by service, gross of credits). Early and a small sample: most of it is building and testing, with almost no visitors yet. The Cost Explorer figures cover the whole account, which is personal and also runs other things, so they are an upper bound for the app.

| Budget | Limit | Actual so far this month | Forecast |
|---|---|---|---|
| `melton-quest-app` (tag `project=melton-quest`) | $25 | $0.02 | not given yet |
| `melton-quest-app-services` (Amplify, Bedrock, Location; read before AgentCore was added to the filter) | $25 | $3.84 | $22.34 |

The forecast is a straight-line guess from building-week usage, not from judging traffic. Neither $10 alert has fired.

Cost Explorer, gross, 1 to 16 December, services that matter for this app:

| Service | USD |
|---|---|
| Amazon Bedrock | 3.83 |
| Amazon Bedrock AgentCore | 4.97 |
| Amazon Location Service | 0.00 |
| Amazon CloudFront | 0.00 |
| Amazon API Gateway | 0.00 |

Other services in the same account with a charge above one cent (not all from this app, so treat as unattributed): Amazon CloudWatch 4.58, Amazon S3 1.54, Amazon ECS 0.38, AWS KMS 0.47, Amazon ECR 0.18, AWS Secrets Manager 0.16, SageMaker 0.27, VPC 0.02, Cost Explorer 0.02. There was no AWS Amplify line in this period. Kiro was a flat-rate subscription charge of 51.61, unrelated to running the app. AWS credits of 68.04 were applied to the account, so the net bill for the period is lower.

Reading: Bedrock matches the services budget ($3.83 of $3.84). AgentCore ($4.97) is not in the services budget filter, so it is only in the account budgets. The app's call spike and test calls explain most of AgentCore and Bedrock. The map cost is under one cent. No measured judging-period figure exists yet.
