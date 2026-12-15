#!/usr/bin/env bash

set -euo pipefail

if [[ $# -ne 1 ]]; then
  printf '用法：./run.sh <实验编号或名称>\n' >&2
  printf '示例：./run.sh 01\n' >&2
  exit 1
fi

case "${1,,}" in
  0|00|check) file_name='00-config-check.ts' ;;
  1|01|basic) file_name='01-basic-stream.ts' ;;
  2|02|events) file_name='02-stream-events.ts' ;;
  3|03|callbacks) file_name='03-stream-callbacks.ts' ;;
  4|04|abort) file_name='04-stream-abort.ts' ;;
  5|05|response) file_name='05-response-conversion.ts' ;;
  6|06|tools) file_name='06-tool-events.ts' ;;
  *)
    printf "找不到流式实验 '%s'。请输入 00 到 06。\n" "$1" >&2
    exit 1
    ;;
esac

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd -- "$script_dir"
printf '运行 %s\n' "$file_name"

# WSL 可能从 Windows/Codex 会话继承另一组 OPENAI_* 变量。
# 实验配置由项目根目录的 .env 统一提供，避免旧中转地址覆盖本地配置。
unset OPENAI_API_KEY OPENAI_BASE_URL OPENAI_MODEL OPENAI_WIRE_API

# Node.js 默认不会读取 HTTPS_PROXY/HTTP_PROXY，WSL 直连中转服务可能连接超时。
# 项目要求 Node.js 22.12+，支持该开关的版本会自动复用当前代理配置。
if [[ -z "${NODE_USE_ENV_PROXY:-}" ]] && node --help 2>&1 | grep -q -- '--use-env-proxy'; then
  export NODE_USE_ENV_PROXY=1
fi

exec npx --no-install tsx "$file_name"
