#!/usr/bin/env bash
# Remove what scripts/agentcore-deploy.sh created, and nothing else.
# Each resource is deleted only if it has the expected name AND tags project=melton-quest
# and created-by=agentcore-deploy.sh. Asks before deleting unless YES=1.
set -euo pipefail

AWS=${AWS:-aws}
REGION=${REGION:-us-east-1}
RUNTIME_NAME=melton_quest_scam_caller
ROLE_NAME=melton-quest-scam-caller-runtime
ACCOUNT=$($AWS sts get-caller-identity --query Account --output text)
BUCKET=melton-quest-agentcore-$ACCOUNT-$REGION

confirm() {
  [ "${YES:-0}" = 1 ] && return 0
  read -r -p "$1 [y/N] " a
  [ "$a" = y ] || [ "$a" = Y ]
}

RUNTIME_ID=$($AWS bedrock-agentcore-control list-agent-runtimes --region "$REGION" \
  --query "agentRuntimes[?agentRuntimeName=='$RUNTIME_NAME'].agentRuntimeId" --output text | tr -s '[:space:]' ' ' | xargs)
if [ -n "$RUNTIME_ID" ]; then
  ARN=$($AWS bedrock-agentcore-control get-agent-runtime --region "$REGION" --agent-runtime-id "$RUNTIME_ID" --query agentRuntimeArn --output text)
  TAGS=$($AWS bedrock-agentcore-control list-tags-for-resource --region "$REGION" --resource-arn "$ARN" --output json)
  if echo "$TAGS" | grep -q '"project": "melton-quest"' && echo "$TAGS" | grep -q '"created-by": "agentcore-deploy.sh"'; then
    confirm "Delete AgentCore runtime $RUNTIME_ID?" && \
      $AWS bedrock-agentcore-control delete-agent-runtime --region "$REGION" --agent-runtime-id "$RUNTIME_ID" >/dev/null && \
      echo "deleted runtime $RUNTIME_ID"
  else
    echo "skip runtime $RUNTIME_ID: tags do not match"
  fi
fi

if $AWS iam get-role --role-name "$ROLE_NAME" >/dev/null 2>&1; then
  TAGS=$($AWS iam list-role-tags --role-name "$ROLE_NAME" --output json)
  if echo "$TAGS" | grep -q '"Value": "melton-quest"' && echo "$TAGS" | grep -q '"Value": "agentcore-deploy.sh"'; then
    if confirm "Delete IAM role $ROLE_NAME?"; then
      $AWS iam delete-role-policy --role-name "$ROLE_NAME" --policy-name scam-caller || true
      $AWS iam delete-role --role-name "$ROLE_NAME"
      echo "deleted role $ROLE_NAME"
    fi
  else
    echo "skip role $ROLE_NAME: tags do not match"
  fi
fi

if $AWS s3api head-bucket --bucket "$BUCKET" --region "$REGION" >/dev/null 2>&1; then
  TAGS=$($AWS s3api get-bucket-tagging --bucket "$BUCKET" --region "$REGION" --output json 2>/dev/null || echo '{}')
  if echo "$TAGS" | grep -q '"Value": "melton-quest"' && echo "$TAGS" | grep -q '"Value": "agentcore-deploy.sh"'; then
    if confirm "Empty and delete bucket $BUCKET?"; then
      $AWS s3 rm "s3://$BUCKET/scam-caller/" --recursive --region "$REGION" --only-show-errors
      $AWS s3api delete-bucket --bucket "$BUCKET" --region "$REGION"
      echo "deleted bucket $BUCKET"
    fi
  else
    echo "skip bucket $BUCKET: tags do not match"
  fi
fi
