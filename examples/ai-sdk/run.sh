#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
GROUP="${1:-}"
EXPERIMENT="${2:-}"

if [[ -z "$GROUP" || -z "$EXPERIMENT" ]]; then
  echo "用法：./examples/ai-sdk/run.sh <分组> <编号>"
  echo "示例：./examples/ai-sdk/run.sh generate-text 01"
  exit 1
fi

case "$GROUP" in
  generate-text)
    DIRECTORY="generate-text"
    PREFIX=""
    ;;
  stream-text)
    DIRECTORY="stream-text"
    PREFIX=""
    ;;
  structured-output)
    DIRECTORY="structured-output"
    PREFIX=""
    ;;
  tool-calling)
    DIRECTORY="tool-calling"
    PREFIX=""
    ;;
  *)
    echo "找不到实验分组：$GROUP"
    exit 1
    ;;
esac

case "$DIRECTORY:$EXPERIMENT" in
  generate-text:00) FILE="00-config-check.ts" ;;
  generate-text:01) FILE="01-basic.ts" ;;
  generate-text:02) FILE="02-system-and-settings.ts" ;;
  generate-text:03) FILE="03-messages.ts" ;;
  generate-text:04) FILE="04-result-details.ts" ;;
  generate-text:05) FILE="05-prompt-vs-messages.ts" ;;
  generate-text:06) FILE="06-temperature-comparison.ts" ;;
  generate-text:07) FILE="07-output-limit.ts" ;;
  generate-text:08) FILE="08-finish-reason.ts" ;;
  generate-text:09) FILE="09-error-handling.ts" ;;
  generate-text:10) FILE="10-retry.ts" ;;
  generate-text:11) FILE="11-abort-and-timeout.ts" ;;
  generate-text:12) FILE="12-provider-options.ts" ;;
  stream-text:00) FILE="00-config-check.ts" ;;
  stream-text:01) FILE="01-basic-stream.ts" ;;
  stream-text:02) FILE="02-stream-events.ts" ;;
  stream-text:03) FILE="03-stream-callbacks.ts" ;;
  stream-text:04) FILE="04-stream-abort.ts" ;;
  stream-text:05) FILE="05-response-conversion.ts" ;;
  stream-text:06) FILE="06-tool-events.ts" ;;
  structured-output:00) FILE="00-config-check.ts" ;;
  structured-output:01) FILE="01-basic-object.ts" ;;
  structured-output:02) FILE="02-array-and-enum.ts" ;;
  structured-output:03) FILE="03-schema-validation.ts" ;;
  tool-calling:00) FILE="00-config-check.ts" ;;
  tool-calling:01) FILE="01-basic-tool.ts" ;;
  tool-calling:02) FILE="02-tool-events.ts" ;;
  tool-calling:03) FILE="03-tool-error.ts" ;;
  tool-calling:04) FILE="04-multi-step-agent.ts" ;;
  *)
    echo "找不到 $GROUP 的实验编号：$EXPERIMENT"
    exit 1
    ;;
esac

cd "$PROJECT_ROOT"
echo "运行 examples/ai-sdk/$DIRECTORY/$FILE"
npx tsx "examples/ai-sdk/$DIRECTORY/$FILE"