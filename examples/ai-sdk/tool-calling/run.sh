#!/usr/bin/env bash

set -euo pipefail

if [[ $# -ne 1 ]]; then
  printf '用法：./run.sh <实验编号或名称>\n' >&2
  printf '示例：./run.sh 01\n' >&2
  exit 1
fi

case "${1,,}" in
  0|00|check) file_name='00-config-check.ts' ;;
  1|01|basic) file_name='01-basic-tool.ts' ;;
  2|02|events) file_name='02-tool-events.ts' ;;
  3|03|error) file_name='03-tool-error.ts' ;;
  4|04|agent) file_name='04-multi-step-agent.ts' ;;
  *)
    printf "找不到工具调用实验 '%s'。请输入 00 到 04。\n" "$1" >&2
    exit 1
    ;;
esac

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd -- "$script_dir"
printf '运行 %s\n' "$file_name"

# WSL 可能从 Windows/Codex 会话继承另一组 OPENAI_* 变量。
# 实验配置由项目根目录的 .env 统一提供，避免旧接口地址覆盖本地配置。
unset OPENAI_API_KEY OPENAI_BASE_URL OPENAI_MODEL OPENAI_WIRE_API
exec npx --no-install tsx "$file_name"
