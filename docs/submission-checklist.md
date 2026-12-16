# Submission checklist

Every competition requirement (from `.kiro/steering/competition-rules.md`; re-read the [official rules](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae) before submitting). The Status column is for the lead to fill: `todo`, `done`, `checked <date>`. Rows marked **OWNER** can only be done by the owner.

Deadline: 2027-01-15 23:59 PT (2027-01-16 07:59 UK). Internal deadline: 2027-01-12.

| ID | Requirement | Evidence file or link | Who | Status |
|---|---|---|---|---|
| RULE-01 | AWS Agent Toolkit with the Amplify skill installed and used to build the app | [`proof/README.md`](proof/README.md), [`proof/t0-2-skill-install.txt`](proof/t0-2-skill-install.txt), Amplify CLI outputs in `proof/` | Agent | |
| RULE-02a | Web app with an Amplify front end (Amplify Hosting) | `amplify.jsonc`, [`architecture.md`](architecture.md), `proof/t0-*-deploy*.txt` | Agent | |
| RULE-02b | Built on the Amplify free tier (Basic plan) | Plan screenshot or `aws amplifygen3 app get --app melton-quest` output (sanitised), [`costs.md`](costs.md) | Lead | |
| RULE-02c | Live and publicly reachable, signed out, by judges and the AI scorer. Production deployed and reachable until judging ends | Live URL: [https://melton-quest.amplify.app](https://melton-quest.amplify.app). Resume runbook: [`resume.md`](resume.md) | Lead | Done: production deploy 2026-12-16, smoke test passed |
| PROD-1 | Production environment set up with least privilege | Role `melton-quest-production-amplify` (least privilege, full role-permissions mode). Integrations `mq_ai`, `mq_embed`, `mq_call`. 29 lessons seeded. Database lint warnings are intended: the tables are server-only, with no client grants. See [`architecture.md`](architecture.md) and [`call-spike.md`](call-spike.md) | Lead | Done: production deploy 2026-12-16, smoke test passed |
| RULE-02d | Not paused by a free-plan limit during judging | Check with the commands in [`resume.md`](resume.md) before submitting and weekly after | Lead | |
| RULE-03 | One category tag: `#social-good` | Builder Center project tag | **OWNER** | |
| RULE-04 | Public GitHub repo with the app code and a README | https://github.com/markjamesross/melton-quest, [`../README.md`](../README.md) | Lead | |
| RULE-05 | OSI-approved licence | [`../LICENSE`](../LICENSE) (Apache-2.0), [`../NOTICE`](../NOTICE), [`licences.md`](licences.md) | Agent | |
| RULE-06 | Demo video under 3 minutes | Video URL and length: `<VIDEO-URL>`. Script: [`video-script.md`](video-script.md) | **OWNER** (upload) | |
| RULE-07 | Video says the competition name out loud | Script line in [`video-script.md`](video-script.md); confirm in the final cut | Lead | |
| RULE-08 | Video description starts with `#AWSAmplifyCompetition` | YouTube description text | **OWNER** | |
| RULE-09 | Video public on YouTube | Link: `<VIDEO-URL>`. Open it in a private window to check it is public | **OWNER** | |
| RULE-10 | Video has no third-party trademarks, copyrighted music or other material | Photos are on `/credits` and [`images.md`](images.md); made-up brands only; no music, or music listed in `docs/evidence/asset-licences.md` (not yet created) | Lead | |
| RULE-11 | Article of 500+ words on AWS Builder Center | Article URL: `<ARTICLE-URL>`. Outline: [`article-outline.md`](article-outline.md). Word count: | **OWNER** (publish) | |
| RULE-12 | Article covers (a) build and problem, (b) "aha" moment, (c) tip for builders, (d) lessons, (e) cost of running, (f) category, (g) links to live app, repo and video | Outline and costs: [`article-outline.md`](article-outline.md), [`costs.md`](costs.md) | Lead, then **OWNER** | |
| RULE-13 | Original app, not published before | First commit 2026-12-14 (`git log --reverse`), new repo. Submissions opened 2026-12-07 | Lead | |
| ELIG-1 | Entrant is 18+ with a builder.aws.com profile; not an excluded country (UK is allowed) | Owner's own check | **OWNER** | |
| ELIG-2 | No Amazon or AWS employee or household member on the entry | Owner's own check | **OWNER** | |
| ELIG-3 | One entry per person or team | Owner's own check | **OWNER** | |
| ELIG-4 | No conflict of interest if a prize is accepted | Owner confirmed on 2026-12-14 that this is a personal competition | **OWNER** | |
| COND-1 | Content: nothing illegal or offensive, no real emails, texts or calls sent, made-up brands only | `npm run check:content` (banned brand list), [`content-rules.md`](content-rules.md) | Agent | |
| COND-2 | No third-party IP: no association, cheesemaker or shop logos | [`images.md`](images.md), [`licences.md`](licences.md) | Agent | |
| COND-3 | Personal data kept to a minimum (UK GDPR); photos, messages and calls not stored | `/privacy` page, [`architecture.md`](architecture.md) section 4, README privacy section | Agent | |
| COST-1 | Spend caps, per-user limits and budget alerts for services outside Amplify | [`costs.md`](costs.md), [`proof/t0-8-budgets.txt`](proof/t0-8-budgets.txt) | Lead | |
| FINAL | Final submission form completed on Builder Center, before the deadline | Submission confirmation | **OWNER** | |

## Before submitting

- Replace `<VIDEO-URL>` and `<ARTICLE-URL>` in the README and in this file (the live app URL is already in).
- Visit the live app signed out on a phone and a laptop: home, Pie Shop, Trail, Escape Room, Photo Check, Check a Message, Practice Call.
- Run `npm run lint`, `npm run check:content`, `npm test` and `npm run build` on `main`, and check CI is green.
- Re-run the secret and privacy scan (see the PR description of the final README change for the method).
