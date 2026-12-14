---
inclusion: always
---

# Competition rules: AWS "Amplify your Ideas" Competition

Binding for every spec, design, task and commit in this repo. Source: the official
Terms and Conditions, last updated 2026-12-09, on the
[competition page](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae).
If this file and the official rules disagree, the official rules win. Re-check them
before submitting, because AWS can change the competition at any time.

## Key dates

| Event | Pacific time (PT) | UK time |
|---|---|---|
| Submissions open | 2026-12-07 17:00 | 2026-12-08 01:00 |
| **Submission deadline** | **2027-01-15 23:59** | **2027-01-16 07:59** |
| Judging period | 2027-01-16 to 2027-02-12 23:59 | to 2027-02-13 07:59 |
| Finalist revisions | 1 week, window set by AWS | |

Our internal deadline is **2027-01-12** (3 days spare).
The app must stay live and reachable from submission until judging ends, and through
the finalist revision week and Gate 3.

## Eligibility (checked by the entrant, not the code)

- Age 18+, with a builder.aws.com profile. The UK is not on the excluded list.
- Amazon/AWS employees and their households cannot enter.
- One entry per person or team. A team can have up to 5 people.
- Finalists may be checked against Builder Center and LinkedIn.
- When accepting a prize, the winner confirms it causes no conflict of interest or
  procurement conflict. **Closed 2026-12-14: owner confirmed Atos ethics is fine, this is a personal competition.**
  because Atos is an AWS partner.

## Submission requirements (all mandatory)

| ID | Requirement | Evidence we keep |
|---|---|---|
| RULE-01 | Install the AWS Agent Toolkit with the **AWS Amplify skill** and use it to build the app | Install command output, skill listing, agent session logs and screenshots in `docs/evidence/` |
| RULE-02 | Web app with an **AWS Amplify front end**, built on the **Amplify free tier** (Basic plan), live and publicly reachable by the judges **and the AI scoring system** | Amplify app ID, plan screenshot, public URL |
| RULE-03 | One category tag: **#social-good** (our choice) | Builder Center project tag |
| RULE-04 | **Public GitHub repo** with the app code and a README | Repo URL |
| RULE-05 | Repo under an **OSI-approved open source licence** (we use Apache-2.0) | `LICENSE` file |
| RULE-06 | Demo video **under 3 minutes** (judges may stop at 3:00) | Video URL and length |
| RULE-07 | Video **says the competition's name out loud** | Script line |
| RULE-08 | Video description **starts with `#AWSAmplifyCompetition`** | Description text |
| RULE-09 | Video public on **YouTube, Vimeo, Facebook Video or Youku** (we use YouTube) | Link |
| RULE-10 | Video has **no third-party trademarks, copyrighted music or other material** without permission | Asset licence list |
| RULE-11 | Article of **500+ words on AWS Builder Center** | Word count |
| RULE-12 | Article covers: (a) build overview, why it matters, the problem; (b) an "aha" moment; (c) a tip or resource for builders; (d) what was learned and what to do differently; (e) **cost of running the app**; (f) the category; (g) **links to the live app, repo and video** | Checklist in `docs/article-checklist.md` |
| RULE-13 | **Original app, not published before** | New repo, first commit after 2026-12-07 |

## Ship gate (pass/fail, no exceptions)

- Live on AWS Amplify at a public URL **when it is evaluated**.
- All submission items present.
- Reachable by **both the AI scoring system and human judges**. So: no sign-in wall on
  the landing page, a guest or demo mode, content that renders without JavaScript
  where possible, and no bot blocking that would stop an AI crawler.

**Free-plan risk:** when the Basic plan hits a limit, Amplify **pauses** the resource
instead of billing. A paused backend stays down until `aws amplifygen3 backend resume`
is run. A pause during judging fails the ship gate. Every design must keep usage far
below the free allowances, and we must have monitoring and a resume runbook.

## Judging (Gates 1 to 3, 25% each)

1. **Technical innovation and originality**: fresh idea, creative use of Amplify and
   other AWS services. Tie-breaker.
2. **Craft and execution**: clean, responsive UI, solid error handling, well-organised
   repo, a README that lets someone else run it, reliable at the public URL.
3. **Usefulness and impact**: a named, specific user, a clear problem, proof it helps.
4. **Creativity and storytelling**: the article and video open with the problem, show
   the app working, and share an honest "aha" moment.

## Content and conduct rules

- The submission must not do or promote anything illegal, offensive or disparaging, or
  cause harm to others or to AWS. For the scam-awareness game this means: **never send
  real emails, texts or calls**, never collect real credentials, and use **only
  made-up brands** (no real banks, couriers, councils or HMRC look-alikes).
- No third-party IP. Do not use Melton Mowbray Pork Pie Association or Stilton
  Cheesemakers' Association logos, shop logos or brand artwork. Plain factual mention of
  place and food names is fine.
- We keep ownership. The repo is viewable and reusable under its licence.
- Personal data: keep the least possible (UK GDPR). No storing faces, precise location
  history or real names by default. Photos for the food check are deleted after the
  check unless the user opts in.

## Cost rules

- Amplify Basic plan only (free). No paid plan.
- Services billed outside the plan (for example Amazon Bedrock and Amazon S3) must have
  a hard spend cap, per-user rate limits and an AWS Budget alarm.
- Running cost is a required article item (RULE-12e), so measure it from day one.
- Deploy to the **personal AWS account (default CLI profile)**, region **us-east-1
  (N. Virginia)**. Never use the Atos account.

## Cost and account limits (added 2026-12-14)

- The app runs in the owner's main personal account, which also hosts other work. Tag every resource `project=melton-quest`.
- Budget alerts: $50 steps up to $500 for the account. Budgets only warn late, so the app-level daily cap is the real limit.
- No CAPTCHA and no sign-in. The AI scorer and judges must reach every feature.
- Bedrock: Amazon (Nova) or open-weight (Llama, Mistral, DeepSeek) models only. No Anthropic or Marketplace models.

## Architecture principle (added 2026-12-14)

- Use what Amplify provides first: hosting, Postgres backend, Data API. Do not create separate databases or servers (no RDS, Aurora, DynamoDB or hand-made Lambda) when Amplify can do it.
- A service outside Amplify needs a reason and a rule check, written in the service register in `docs/architecture.md`, before it is added.
- Rule check: the rules require an Amplify front end on the Amplify free tier, and the judging praises creative use of Amplify "and other AWS services". Other AWS services (for example Bedrock) are therefore allowed. They cost money outside the Amplify plan, so they also fall under the cost rules above.
- Non-AWS services need extra care: avoid them unless there is no AWS option. The video host (YouTube) is required by the rules.
