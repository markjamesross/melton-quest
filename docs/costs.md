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
| `melton-quest-app-services` | Services: AWS Amplify, Amazon Bedrock, Amazon Location Service | $25 | $10, $25 actual |

A budget cannot combine a tag filter and a service filter with OR, so there are two. The services budget is the safety net:

- The tag `project` was **Inactive** as a cost allocation tag. It was activated on 2026-12-14 with `aws ce update-cost-allocation-tags-status`. It applies to costs from now on only, and can take up to 24 hours to show in Billing.
- Amplify Gen 3 (`amplifygen3`) has no tag option, so Amplify app resources probably do not carry the tag. Bedrock and Location costs only carry it if those resources or calls are tagged.
- The Amplify service name in billing is `AWS Amplify`. Gen 3 has not billed anything yet, so the exact name is unverified. Basic plan Amplify usage is free anyway, so the budget mainly catches Bedrock and Location.

### Email

All alerts go to the owner's email address (kept out of this public repo). This is the IAM user name of the account, and it is an assumption. To change it, edit each notification's subscriber in the Budgets console, or use `aws budgets update-subscriber`. The address receives no alert until the owner confirms it is correct.

### Existing budgets (untouched)

`1000 Billing Alert` ($500, alert at 100) and `My Monthly Cost Budget` ($20) existed before and were not changed.

### Price of budgets

Monitoring and notifications are free. Only budgets with actions (automatic IAM, SCP or resource changes) are charged: the first two action-enabled budgets per month are free, then $0.10 a day each ([AWS Budgets pricing](https://aws.amazon.com/aws-cost-management/aws-budgets/pricing/)). These budgets have no actions, so they cost $0.

### Limits

Budgets alert late. Cost data updates up to three times a day, so a spend spike can pass a threshold hours before the email. The app's daily cap is the real limit.
