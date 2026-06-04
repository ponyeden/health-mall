#!/usr/bin/env bash
set -euo pipefail
PORT="${1:-3002}"
echo "=== 端口 $PORT ==="
lsof -i ":$PORT" 2>/dev/null || echo "(无进程监听)"

echo "=== Docker MySQL ==="
docker ps --filter name=health-mall-mysql 2>/dev/null || echo "Docker 未运行或无容器"

echo "=== curl health ==="
curl -sf "http://127.0.0.1:$PORT/health" && echo "" || echo "失败: 请先 cd server && npm run start:dev"
