# Submission checklist

Last checked: 2026-12-16 (UK), from the repo, `curl` against the live site, `gh repo view` and `aws amplifygen3 app get`. Re-read the [official rules](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae) before submitting. Rule texts are in `.kiro/steering/competition-rules.md`.

Deadline: 2027-01-15 23:59 PT (2027-01-16 07:59 UK). Internal deadline: 2027-01-12.

## Owner steps, in order

1. **Make the GitHub repo public.** On 2026-12-16 `gh repo view markjamesross/melton-quest` returned `visibility: PRIVATE`. RULE-04 needs a public repo and judges cannot see a private one. GitHub settings were not changed by this pass. Suggested at the same time: a description, for example "A free, calm scam-safety game for people aged 60+, set in Melton Mowbray. Built on AWS Amplify.", the homepage `https://melton-quest.amplify.app`, and topics `aws-amplify`, `scam-prevention`, `nextjs`, `amazon-bedrock`, `accessibility`, `social-good`. The repo has no description or topics today. After publishing, open it in a private window to check.
2. **Record the narration** from [`video-script.md`](video-script.md) (about 2:29 of speech, 2:44 planned), over clips re-recorded on production with [`recording.md`](recording.md). Say "AWS Amplify your Ideas Competition" aloud. Captions on. Check the final length is under 3:00.
3. **Upload the video to YouTube, public.** Paste the description from [`video-description.txt`](video-description.txt). It starts with `#AWSAmplifyCompetition`. Open it in a private window to check it plays.
4. **Publish the article on AWS Builder Center** from [`article.md`](article.md), with the `#social-good` tag and links to the live app, the repo and the video. Replace `{{VIDEO_URL}}`. The article is about 1,700 words with tables (500 needed).
5. **Paste the video and article links** into [`../README.md`](../README.md) (replace `<VIDEO-URL>` and `<ARTICLE-URL>`), into [`article.md`](article.md) and into the YouTube description (replace `{{ARTICLE_URL}}`). Commit and push through a pull request.
6. **Submit the entry** on the competition page before the deadline. Keep the confirmation.
7. **Keep the app live until 15 February 2027**, and run the weekly check from [`resume.md`](resume.md) (backend status, BCU hours, an HTTP 200 from the home page, resume if paused). Before submitting, run it once more.
8. Your own checks: 18 or over with a builder.aws.com profile (ELIG-1), no Amazon or AWS employee or household member on the entry (ELIG-2), one entry per person or team (ELIG-3).

## Requirements and status

Status values: `done` (checked on the date shown), `open` (not done), `owner` (only the owner can do it), `not verified` (could not be checked from here).

| ID | Requirement | Evidence | Status |
|---|---|---|---|
| RULE-01 | AWS Agent Toolkit with the Amplify skill installed and used | [`proof/README.md`](proof/README.md), [`proof/skill-installed.txt`](proof/skill-installed.txt) (skill `aws-amplify` v3 installed), [`proof/t0-2-skill-install.txt`](proof/t0-2-skill-install.txt), [`proof/amplify-skill-use.md`](proof/amplify-skill-use.md). No screenshots yet | done 2026-12-16 (files); screenshots are optional |
| RULE-02a | Web app with an Amplify front end | `amplify.jsonc`; `aws amplifygen3 app get --app melton-quest` on 2026-12-16 lists a `production` environment at `https://melton-quest.amplify.app` and a `preview` environment; backend `READY` | done 2026-12-16 |
| RULE-02b | Built on the Amplify free tier (Basic plan) | [`costs.md`](costs.md), [`resume.md`](resume.md). The `app get` output does not print the plan, and no plan screenshot is saved | not verified: owner to check the plan in the Amplify console and save a screenshot |
| RULE-02c | Live, public, signed out | `curl` on 2026-12-16 returned 200 for `/`, `/shop`, `/trail`, `/room`, `/photo-check`, `/cards`, `/check`, `/call`, `/credits` and `/privacy` at https://melton-quest.amplify.app. Not checked here: that each AI feature answers (daily limits may apply) | done 2026-12-16 (pages); recheck before submitting |
| PROD-1 | Production environment with least privilege | Role `melton-quest-production-amplify`, full role-permissions mode, integrations `mq_ai`, `mq_embed`, `mq_call`, 29 lessons seeded. See [`architecture.md`](architecture.md), [`call-spike.md`](call-spike.md). Database lint warnings are intended (server-only tables, no client grants). No production deploy output is saved in `proof/` | done (per deploy notes of 2026-12-16); role not re-read in this pass |
| RULE-02d | Not paused by a free-plan limit during judging | `app get` on 2026-12-16: backend `READY`, 1.28 BCU-hours this month, last used 2026-12-16. Weekly check in [`resume.md`](resume.md) | open until 15 Feb 2027 (owner, weekly) |
| RULE-03 | One category tag: `#social-good` | Builder Center project tag | owner |
| RULE-04 | Public GitHub repo with the app code and a README | README exists ([`../README.md`](../README.md)). Repo is **PRIVATE** on 2026-12-16. No description or topics | **open: make public** (owner step 1) |
| RULE-05 | OSI-approved licence | [`../LICENSE`](../LICENSE) exists. GitHub reads it as `apache-2.0` (Apache License 2.0). [`../NOTICE`](../NOTICE), [`licences.md`](licences.md) | done 2026-12-16 |
| RULE-06 | Demo video under 3 minutes | Script plans 2:44 ([`video-script.md`](video-script.md)). No video exists yet. Video URL: `<VIDEO-URL>` | owner |
| RULE-07 | Video says the competition name out loud | Script line at 0:18 to 0:32. Confirm in the final cut | owner (confirm in recording) |
| RULE-08 | Video description starts with `#AWSAmplifyCompetition` | First line of [`video-description.txt`](video-description.txt) | text done; owner to paste it |
| RULE-09 | Video public on YouTube | Link `<VIDEO-URL>` | owner |
| RULE-10 | No third-party trademarks, copyrighted music or other material in the video | Photos are on `/credits` and in [`images.md`](images.md); made-up brands only; no music (so `docs/evidence/asset-licences.md` is not needed and does not exist). Final cut not yet seen | owner (check the final cut) |
| RULE-11 | Article of 500+ words on Builder Center | [`article.md`](article.md), about 1,700 words with tables and links. Article URL `<ARTICLE-URL>` | text done; owner to publish |
| RULE-12 | Article covers build and problem, aha moment, tip, lessons, cost, category and links | [`article.md`](article.md) has each as a heading or section, plus [`costs.md`](costs.md). The video link is a `{{VIDEO_URL}}` placeholder | text done; links owner |
| RULE-13 | Original app, not published before | First commit 2026-12-14 15:56 UTC (`git log --reverse`, commit `7ec7285` "Initial commit"), in a new repo. Submissions opened 2026-12-07 | done 2026-12-16 |
| ELIG-1 to ELIG-3 | 18+, no Amazon or AWS household member, one entry | Owner's own check | owner |
| ELIG-4 | No conflict of interest if a prize is accepted | Owner confirmed on 2026-12-14 that this is a personal competition | done (owner's statement) |
| COND-1 | Nothing illegal or offensive, no real emails or texts sent, made-up brands only | `npm run check:content` (banned brand list), [`content-rules.md`](content-rules.md). Run on 2026-12-16 for this pass: see the pull request | done (CI) |
| COND-2 | No third-party IP or logos | [`images.md`](images.md), [`licences.md`](licences.md) | done 2026-12-16 |
| COND-3 | Personal data kept to a minimum; photos, messages and calls not stored | `/privacy` returns 200; [`architecture.md`](architecture.md) section 4; README privacy section. Only a hashed visitor id and daily counts are kept | done 2026-12-16 |
| COST-1 | Spend caps, per-user limits and budget alerts | [`costs.md`](costs.md), [`proof/t0-8-budgets.txt`](proof/t0-8-budgets.txt). The services budget now includes Bedrock AgentCore. Read from the budgets output of 2026-12-16 in `costs.md`, not re-read in this pass | done |
| FINAL | Submission form completed before the deadline | Confirmation | owner |

## What to say if a judge asks

**Is it free tier?** The app runs on the Amplify Basic plan, which is $0 and pauses at an allowance instead of billing. Amazon Bedrock, Bedrock AgentCore and Amazon Location Service are billed separately, and Basic does not cover them. We keep those small with daily caps and budgets. I have not saved a screenshot of the plan itself.

**What does it cost?** From [`costs.md`](costs.md): a measured 3-minute Practice Call is about $0.020 (about $0.055 if both sides talk the whole time, assumed). The cap of 20 calls a day gives about $13 to $34 a month at full use. A few hundred calls during judging is about $6 to $17 (estimate). Map tiles are about $0.04 per 1,000. The first real spend, 1 to 16 December, for my whole personal account and mostly building and testing, was Bedrock $3.83, AgentCore $4.97 and Location under a cent. The cost of one Photo Check or Check a Message is not measured.

**Is data stored?** No photos, pasted messages or call audio are stored or logged. They live in server memory for one request. The server keeps a hashed visitor id (with a daily salt) and daily counts, to enforce limits, in Amplify Postgres. Progress, cards and text size stay in the player's browser. See `/privacy`.

**Can it be abused?** Each visitor is limited (Photo Check and Check a Message 20 a day, Practice Call 3 a day), and the whole app is limited per day (200, 200 and 20). A call lasts at most 3 minutes. The visitor id comes from the CloudFront-set `CloudFront-Viewer-Address` header, not the header a visitor can fake. The counters are in Postgres tables with row level security and no browser grants. The call guard hides digits before they reach a model or a log. Budget alerts back this up. Limits are per visitor id, so a determined person with many addresses could use up the daily totals, and then other players see "come back tomorrow". That is the trade for keeping cost bounded.

**Is it original?** The first commit is `7ec7285`, 2026-12-14, in a new repo, a week after submissions opened on 2026-12-07 (`git log --reverse | head -1`). Photos are openly licensed from Wikimedia Commons with credits at `/credits`. Scam messages and brands are made up.

**Which AI features, and which models?** Check a Message, Photo Check, the call debrief and typed calls use Amazon Nova 2 Lite on Amazon Bedrock. Check a Message also uses Nova multimodal embeddings for vector search in Amplify's Postgres (pgvector). The voice Practice Call uses Amazon Nova 2.5 Sonic, hosted on Amazon Bedrock AgentCore Runtime, with a synthetic voice, which the video description says. Photo Check is not perfect: in a test of 44 photos, 6 of 31 food photos were still missed, and none of the 13 other photos won a card without a question ([`model-test.md`](model-test.md)). The app was built with the Kiro agent in KiroCrew, with each spec and change reviewed by the owner.

**Proof of the Amplify skill?** [`proof/README.md`](proof/README.md): `skill-installed.txt` (the `aws-amplify` v3 skill listed as installed in Kiro), `t0-2-skill-install.txt` (the install command), `amplify-skill-use.md` (each pull request matched to the skill reference it followed) and saved `aws amplifygen3` deploy outputs. The proof folder has no screenshots yet.

## Before submitting

- Do the owner steps above, then replace `<VIDEO-URL>` and `<ARTICLE-URL>` in the README, `{{VIDEO_URL}}` in the article and `{{ARTICLE_URL}}` in the video description.
- Visit the live app signed out on a phone and a laptop: home, Pie Shop, Trail, Escape Room, Photo Check (try a plain pork pie photo and tap "Yes, that is it"), Check a Message, Practice Call.
- Run `npm run lint`, `npm run check:content`, `npm test` and `npm run build` on `main`, and check CI is green.
- Re-run the secret and privacy scan: no personal email, AWS account id or key values anywhere in the repo.
