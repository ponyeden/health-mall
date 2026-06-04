#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "==> 1/4 启动 MySQL (Docker)"
if ! docker compose up -d; then
  echo "Docker 失败。请先打开 Docker Desktop，或改用本机 MySQL（见 docs/START.md）"
  exit 1
fi
echo "等待 MySQL 就绪..."
sleep 8

echo "==> 2/4 安装依赖"
cd server
if [ ! -d node_modules ]; then
  npm install --registry https://registry.npmjs.org/
fi

echo "==> 3/4 同步数据库"
if [ ! -f .env ]; then
  cp .env.example .env
fi
npx prisma db push
npx prisma db seed

echo "==> 4/4 完成"
echo ""
echo "请新开终端执行:  cd $ROOT/server && npm run start:dev"
echo "然后微信开发者工具打开: $ROOT/miniprogram"
echo "详情勾选: 不校验合法域名"
