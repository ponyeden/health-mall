# 实施进度

## 总体：约 75%

| 阶段 | 状态 | 说明 |
|------|------|------|
| P0 商城+佣金+T+7 | ✅ 代码完成 | 需本地 `npm install` + 数据库迁移 |
| P1 合伙人 | ✅ 申请/审核 API | 管理端审核 `POST /admin/partner/:userId/approve` |
| P2 固安履约 | ✅ 地址路由+自提码+核销 | 固安关键词匹配 |
| P3 空罐回购 | ✅ API | 月度大盘批处理 **未做** |
| 小程序 | ✅ 7 个页面 | 需配置 AppID、apiBase |
| 微信支付正式环境 | ⏳ 待你配置 | 当前 `MOCK_WX_PAY=true` |
| 灵工/总部盲返 | ⏳ P1+ | 未实现 |

## 本地启动

```bash
cd /Users/ponyeden/Projects/health-mall
docker compose up -d
cd server && cp .env.example .env && npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run start:dev
```

微信开发者工具打开 `miniprogram/`，详情里勾选不校验合法域名。

## 需要你时

1. 小程序 AppID、商户号
2. 食品经营资质（提审）
3. 正式微信支付与灵工平台对接
