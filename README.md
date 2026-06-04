# 健康体验官商城（P0）

羊奶粉 / 免疫球蛋白社交电商内测版：体验官阶梯礼金、分享绑定、T+7 冻结、基础防刷单、总部发货。

## 结构

- `server/` — NestJS + Prisma + MySQL
- `miniprogram/` — 微信小程序
- `packages/shared/` — 礼金常量（前后端一致）

## 实施进度

详见 [docs/PROGRESS.md](docs/PROGRESS.md)（当前约 **75%**，后端已能编译通过）。

## 快速开始

### 1. 数据库

```bash
cd /Users/ponyeden/Projects/health-mall
docker compose up -d
cd server && cp .env.example .env
npm install --registry https://registry.npmjs.org/
npx prisma migrate dev --name init
npx prisma db seed
npm run start:dev
```

### 2. 小程序

用微信开发者工具打开 `miniprogram/`，在 `config.js` 填写 `apiBase` 与 `appId`。开发阶段可在 `.env` 设 `MOCK_WX_LOGIN=true` 用模拟 openid。

### 3. 需要你配置时

- 微信小程序 AppID、AppSecret
- 微信支付商户号与 API 密钥（未配置时支付走模拟模式）
- 生产环境 `ADMIN_PASSWORD`

详见 `server/.env.example`。

## P0 范围

- ✅ 商品、下单、支付（可模拟）
- ✅ 体验官、分享码、阶梯佣金 + 续期固定提成
- ✅ T+7 解冻、基础风控
- ✅ 管理页发货
- ❌ 区域微仓、合伙人、灵工（P1）
