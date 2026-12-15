#!/usr/bin/env bash

set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

if [[ $# -eq 1 ]]; then
  group="generate-text"
  experiment="$1"
elif [[ $# -eq 2 ]]; then
  group="$1"
  experiment="$2"
else
  printf '用法：./run.sh <实验编号或名称>\n' >&2
  printf '或：./run.sh <分组> <实验编号或名称>\n' >&2
  printf '分组：generate-text、stream-text、structured-output、tool-calling\n' >&2
  exit 1
fi

case "$group" in
  generate-text|stream-text|structured-output|tool-calling)
    ;;
  *)
    printf "找不到实验分组 '%s'。\n" "$group" >&2
    exit 1
    ;;
esac

# 让实验脚本从项目根目录的 .env 读取同一套配置。
unset OPENAI_API_KEY OPENAI_BASE_URL OPENAI_MODEL OPENAI_WIRE_API
exec "$script_dir/examples/ai-sdk/$group/run.sh" "$experiment"
