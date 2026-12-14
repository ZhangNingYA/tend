#!/usr/bin/env bash

set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

if [[ $# -ne 2 ]]; then
  printf '用法：./examples/ai-sdk/run.sh <分组> <实验编号或名称>\n' >&2
  printf '分组：generate-text、stream-text、structured-output、tool-calling\n' >&2
  exit 1
fi

case "$1" in
  generate-text|stream-text|structured-output|tool-calling)
    ;;
  *)
    printf "找不到实验分组 '%s'。\n" "$1" >&2
    exit 1
    ;;
esac

exec "$script_dir/$1/run.sh" "$2"
