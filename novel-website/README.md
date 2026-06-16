# 萤火写作 Web

这是萤火写作的 Web 内测版本，前端使用 Vite，后端使用 FastAPI，默认通过 Docker Compose 连接 PostgreSQL 和 Redis。

## 本地构建

```bash
npm run build
```

后端测试：

```bash
cd backend
python -m pytest
```

核心流程验证：

```bash
cd backend
python scripts/verify_core_flows.py
```

目标机内测验证：

```bash
API_BASE_URL=https://api.example.com/api FRONTEND_URL=https://internal.example.com npm run verify:internal
```

## 内测部署配置

部署前必须设置：

- `SECRET_KEY`：JWT 签名密钥，必须是强随机值。
- `CORS_ORIGINS`：内测前端域名，例如 `https://internal.example.com`。
- `DEEPSEEK_API_KEY`：AI 生成使用的密钥。
- `VITE_API_BASE_URL`：前端访问后端的 `/api` 地址，例如 `https://api.example.com/api`。
- `VITE_ENABLE_MOCK_FALLBACK=false`：内测默认关闭本地 mock fallback。

可从 `.env.example` 复制配置模板。生产构建时，前端变量需要在构建环境中提供。

## 内测支付策略

当前订阅流程是模拟开通，不会真实扣款。支付页必须显示“内测模拟开通”提示。正式收费上线前，需要接入真实支付网关、订单存储、回调验签、重复通知处理和退款/异常订单处理。

## 验收清单

完整内测清单见 `docs/internal-testing-checklist.md`。最低要求：

- `npm run build` 退出码为 `0`。
- `python -m pytest` 全部通过。
- `/api/health` 返回 `{"status":"ok"}`。
- 新账号能完成注册、创建项目、AI 生成、保存章节、导出 Word 和模拟订阅开通。
