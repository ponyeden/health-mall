# AGENTS.md

## Cursor Cloud specific instructions

### 产品概览

健康体验官商城：NestJS API（`server/`）+ 微信小程序（`miniprogram/`）+ 共享常量（`packages/shared/`）。Cloud Agent 端到端验证通常只需 **MySQL + API**；完整 UI 需本机微信开发者工具。

### 首次 / 手动启动依赖

1. **Docker daemon**：本 VM 可能未由 systemd 拉起 Docker。若 `docker ps` 失败，先执行：
   ```bash
   sudo dockerd > /tmp/dockerd.log 2>&1 &
   sleep 3
   ```
2. **MySQL**（仓库根目录）：
   ```bash
   sudo docker compose up -d
   ```
   容器名 `health-mall-mysql`，主机端口 **3307**（见 `docker-compose.yml`）。
3. **数据库与依赖**（若 `scripts/setup.sh` 因无 Docker 权限失败，可手动）：
   ```bash
   cd server
   test -f .env || cp .env.example .env
   npm install --registry https://registry.npmjs.org/
   npx prisma db push
   npx prisma db seed
   ```

`scripts/check.sh` 中的 `docker ps` 在未加入 `docker` 组时需改用 `sudo docker ps`。

### 运行 API（开发）

在 `server/` 目录：

```bash
npm run start:dev
```

默认监听 `http://127.0.0.1:3002`（`server/.env` 的 `PORT`）。开发模式已启用 `MOCK_WX_LOGIN` / `MOCK_WX_PAY`。

### 验证

| 操作 | 命令 |
|------|------|
| 健康检查 | `curl http://127.0.0.1:3002/health` |
| 冒烟（登录→下单→模拟支付→佣金） | `./scripts/smoke-test.sh` |
| 状态脚本 | `./scripts/check.sh` |
| 生产构建 | `cd server && npm run build` |

### Lint / 单元测试

当前 `server/package.json` **未配置** ESLint 或 Jest；以 `npm run build` 与 `./scripts/smoke-test.sh` 作为编译与 API 行为验证。

### 小程序

用微信开发者工具打开 `miniprogram/`，配置 `config.js` 的 `apiBase`（如 `http://127.0.0.1:3002`），并勾选「不校验合法域名」。Cloud VM 上通常无法完成小程序 GUI 联调。

### 密钥

本地开发使用 `server/.env.example` 默认值即可；真实微信 AppID/支付密钥仅生产或联调时需要。
