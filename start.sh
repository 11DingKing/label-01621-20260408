#!/bin/bash
# 快捷启动脚本 - 跳转到 scripts 目录执行
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec "$DIR/scripts/start.sh" "$@"
