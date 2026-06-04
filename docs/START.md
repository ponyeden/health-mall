# 本地跑通一单（必做）

## 方式 A：Docker（推荐）

**先打开 Docker Desktop**，再在终端执行：

```bash
chmod +x /Users/ponyeden/Projects/health-mall/scripts/setup.sh
/Users/ponyeden/Projects/health-mall/scripts/setup.sh
```

然后**新开一个终端**启动 API：

```bash
cd /Users/ponyeden/Projects/health-mall/server
npm run start:dev
```

验证 API：

```bash
curl http://127.0.0.1:3001/health
curl http://127.0.0.1:3001/products
```

## 方式 B：本机已有 MySQL

1. 创建库与用户，或改 `server/.env` 里的 `DATABASE_URL`
2. 执行：

```bash
cd /Users/ponyeden/Projects/health-mall/server
npm install --registry https://registry.npmjs.org/
npx prisma db push
npx prisma db seed
npm run start:dev
```

## 小程序联调

1. 微信开发者工具 → 导入 `/Users/ponyeden/Projects/health-mall/miniprogram`
2. `config.js` → `apiBase: 'http://127.0.0.1:3001'`（3000 被占用时用 3001）
3. 详情 → 本地设置 → **不校验合法域名、不校验 TLS**
4. 编译后：首页 → 商品 → 下单（地址含「固安县」可测自提）→ 支付成功 → 体验官中心

## 模拟走一单（无小程序，curl）

```bash
# 登录
curl -s -X POST http://127.0.0.1:3001/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"code":"buyer1","inviterShareCode":"guanstore"}' | tee /tmp/login.json

# 记下 userId，替换下面 USER_ID
export USER_ID=$(node -pe "JSON.parse(require('fs').readFileSync('/tmp/login.json','utf8')).userId")

curl -s -X POST http://127.0.0.1:3001/orders \
  -H "Content-Type: application/json" -H "x-user-id: $USER_ID" \
  -d '{"productType":"milk","receiverPhone":"13800000001","receiverAddress":"河北省廊坊市固安县测试路1号","preferPickup":true}'

# 记下返回的 id，替换 ORDER_ID
curl -s -X POST http://127.0.0.1:3001/orders/ORDER_ID/pay/mock \
  -H "x-user-id: $USER_ID"
```

## 常见错误

| 现象 | 处理 |
|------|------|
| `permission denied` docker.sock | 打开 Docker Desktop，用系统「终端」执行脚本 |
| `Can't reach database` | `docker compose ps` 确认 mysql 在跑，等 10 秒重试 |
| 小程序请求失败 | 确认 `start:dev` 在跑；勾选不校验域名 |
| 体验官金额为 0 | 用**第二个** mock 用户 `code:buyer2` 下单，且分享码用第一个用户的 `shareCode` |
