#!/usr/bin/env bash
# Deploy the Scam Call Practice caller (agents/scam-caller) to Amazon Bedrock AgentCore Runtime.
# Creates or updates, all tagged project=melton-quest:
#   - S3 bucket  melton-quest-agentcore-<account>-<region>  (private, code zip only)
#   - IAM role   melton-quest-scam-caller-runtime            (least privilege, see below)
#   - AgentCore runtime  melton_quest_scam_caller             (direct code, Python 3.13, HTTP/WebSocket)
# Safe to re-run: it updates the code and settings in place.
# Needs: aws CLI v2 (credentials for the target account), uv.
set -euo pipefail

AWS=${AWS:-aws}
REGION=${REGION:-us-east-1}
MODEL_ID=${MODEL_ID:-amazon.nova-2-5-sonic}
VOICE=${VOICE:-amy}
RUNTIME_NAME=melton_quest_scam_caller
ROLE_NAME=melton-quest-scam-caller-runtime
TAG_KEY=project
TAG_VALUE=melton-quest

ROOT=$(cd "$(dirname "$0")/.." && pwd)
ACCOUNT=$($AWS sts get-caller-identity --query Account --output text)
BUCKET=melton-quest-agentcore-$ACCOUNT-$REGION
KEY=scam-caller/deployment_package.zip
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

echo "== package"
uv run --no-project python "$ROOT/agents/scam-caller/package.py" "$WORK/package.zip"

echo "== bucket s3://$BUCKET"
if ! $AWS s3api head-bucket --bucket "$BUCKET" --region "$REGION" >/dev/null 2>&1; then
  if [ "$REGION" = us-east-1 ]; then
    $AWS s3api create-bucket --bucket "$BUCKET" --region "$REGION" >/dev/null
  else
    $AWS s3api create-bucket --bucket "$BUCKET" --region "$REGION" \
      --create-bucket-configuration LocationConstraint="$REGION" >/dev/null
  fi
  $AWS s3api put-public-access-block --bucket "$BUCKET" --region "$REGION" \
    --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
  $AWS s3api put-bucket-tagging --bucket "$BUCKET" --region "$REGION" \
    --tagging "TagSet=[{Key=$TAG_KEY,Value=$TAG_VALUE},{Key=created-by,Value=agentcore-deploy.sh}]"
fi
$AWS s3 cp "$WORK/package.zip" "s3://$BUCKET/$KEY" --region "$REGION" --only-show-errors

echo "== role $ROLE_NAME"
cat > "$WORK/trust.json" <<JSON
{"Version":"2012-10-17","Statement":[{"Effect":"Allow",
 "Principal":{"Service":"bedrock-agentcore.amazonaws.com"},
 "Action":"sts:AssumeRole",
 "Condition":{"StringEquals":{"aws:SourceAccount":"$ACCOUNT"},
   "ArnLike":{"aws:SourceArn":"arn:aws:bedrock-agentcore:$REGION:$ACCOUNT:*"}}}]}
JSON
# InvokeModelWithBidirectionalStream is authorised by bedrock:InvokeModel (Service Authorization Reference).
cat > "$WORK/perms.json" <<JSON
{"Version":"2012-10-17","Statement":[
 {"Sid":"NovaSonicOnly","Effect":"Allow","Action":"bedrock:InvokeModel",
  "Resource":["arn:aws:bedrock:$REGION::foundation-model/amazon.nova-2-5-sonic",
              "arn:aws:bedrock:$REGION::foundation-model/amazon.nova-2-sonic-v1:0"]},
 {"Sid":"ReadCodePackage","Effect":"Allow","Action":"s3:GetObject",
  "Resource":"arn:aws:s3:::$BUCKET/$KEY"},
 {"Sid":"Logs","Effect":"Allow","Action":["logs:CreateLogGroup","logs:DescribeLogStreams"],
  "Resource":"arn:aws:logs:$REGION:$ACCOUNT:log-group:/aws/bedrock-agentcore/runtimes/$RUNTIME_NAME-*"},
 {"Sid":"LogStreams","Effect":"Allow","Action":["logs:CreateLogStream","logs:PutLogEvents"],
  "Resource":"arn:aws:logs:$REGION:$ACCOUNT:log-group:/aws/bedrock-agentcore/runtimes/$RUNTIME_NAME-*:log-stream:*"},
 {"Sid":"LogGroupsList","Effect":"Allow","Action":"logs:DescribeLogGroups",
  "Resource":"arn:aws:logs:$REGION:$ACCOUNT:log-group:*"},
 {"Sid":"WorkloadToken","Effect":"Allow",
  "Action":["bedrock-agentcore:GetWorkloadAccessToken","bedrock-agentcore:GetWorkloadAccessTokenForJWT","bedrock-agentcore:GetWorkloadAccessTokenForUserId"],
  "Resource":["arn:aws:bedrock-agentcore:$REGION:$ACCOUNT:workload-identity-directory/default",
              "arn:aws:bedrock-agentcore:$REGION:$ACCOUNT:workload-identity-directory/default/workload-identity/$RUNTIME_NAME-*"]}
]}
JSON
if ! $AWS iam get-role --role-name "$ROLE_NAME" >/dev/null 2>&1; then
  $AWS iam create-role --role-name "$ROLE_NAME" --assume-role-policy-document "file://$WORK/trust.json" \
    --description "Melton Quest scam caller on AgentCore Runtime: Nova Sonic only" \
    --tags "Key=$TAG_KEY,Value=$TAG_VALUE" "Key=created-by,Value=agentcore-deploy.sh" >/dev/null
  sleep 10  # IAM propagation
else
  $AWS iam update-assume-role-policy --role-name "$ROLE_NAME" --policy-document "file://$WORK/trust.json"
fi
$AWS iam put-role-policy --role-name "$ROLE_NAME" --policy-name scam-caller --policy-document "file://$WORK/perms.json"
ROLE_ARN=$($AWS iam get-role --role-name "$ROLE_NAME" --query Role.Arn --output text)

echo "== runtime $RUNTIME_NAME"
ARTIFACT="{\"codeConfiguration\":{\"code\":{\"s3\":{\"bucket\":\"$BUCKET\",\"prefix\":\"$KEY\"}},\"runtime\":\"PYTHON_3_13\",\"entryPoint\":[\"agent.py\"]}}"
ENVVARS="AGENT_HOST=0.0.0.0,MODEL_ID=$MODEL_ID,VOICE=$VOICE,BEDROCK_REGION=$REGION,MAX_CALL_SECONDS=180,LOG_LEVEL=INFO"
# Short idle timeout so a finished call stops billing memory quickly (minimum 60 s).
LIFECYCLE="idleRuntimeSessionTimeout=60,maxLifetime=900"
RUNTIME_ID=$($AWS bedrock-agentcore-control list-agent-runtimes --region "$REGION" \
  --query "agentRuntimes[?agentRuntimeName=='$RUNTIME_NAME'].agentRuntimeId" --output text | tr -s '[:space:]' ' ' | xargs)
if [ -z "$RUNTIME_ID" ]; then
  RUNTIME_ID=$($AWS bedrock-agentcore-control create-agent-runtime --region "$REGION" \
    --agent-runtime-name "$RUNTIME_NAME" \
    --description "Melton Quest Scam Call Practice caller (Nova Sonic, WebSocket)" \
    --agent-runtime-artifact "$ARTIFACT" --role-arn "$ROLE_ARN" \
    --network-configuration networkMode=PUBLIC --protocol-configuration serverProtocol=HTTP \
    --lifecycle-configuration "$LIFECYCLE" --environment-variables "$ENVVARS" \
    --tags "$TAG_KEY=$TAG_VALUE,created-by=agentcore-deploy.sh" \
    --query agentRuntimeId --output text)
else
  $AWS bedrock-agentcore-control update-agent-runtime --region "$REGION" --agent-runtime-id "$RUNTIME_ID" \
    --description "Melton Quest Scam Call Practice caller (Nova Sonic, WebSocket)" \
    --agent-runtime-artifact "$ARTIFACT" --role-arn "$ROLE_ARN" \
    --network-configuration networkMode=PUBLIC --protocol-configuration serverProtocol=HTTP \
    --lifecycle-configuration "$LIFECYCLE" --environment-variables "$ENVVARS" >/dev/null
fi

for _ in $(seq 1 60); do
  STATUS=$($AWS bedrock-agentcore-control get-agent-runtime --region "$REGION" --agent-runtime-id "$RUNTIME_ID" --query status --output text)
  [ "$STATUS" = READY ] && break
  case "$STATUS" in *FAILED*) echo "runtime status $STATUS" >&2; exit 1;; esac
  sleep 5
done
RUNTIME_ARN=$($AWS bedrock-agentcore-control get-agent-runtime --region "$REGION" --agent-runtime-id "$RUNTIME_ID" --query agentRuntimeArn --output text)
echo "status: $STATUS"
echo "AGENTCORE_RUNTIME_ARN=$RUNTIME_ARN"
echo "AGENTCORE_REGION=$REGION"
