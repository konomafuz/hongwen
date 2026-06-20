# 萤火红文小说工作台

萤火红文小说工作台是面向网文、短篇和短剧创作者的 AI 写作工作台。当前版本处于公开试用 MVP 收口阶段，目标是验证“从灵感到可导出稿件”的核心流程是否稳定、可理解、可持续迭代。

## 本地开发

前端构建：

```bash
npm run build
```

后端测试：

```bash
cd backend
.venv\Scripts\python.exe -m pytest
```

核心流程验证：

```bash
cd backend
.venv\Scripts\python.exe -W ignore scripts\verify_core_flows.py
```

目标环境内测验证：

```bash
API_BASE_URL=https://api.example.com/api FRONTEND_URL=https://internal.example.com npm run verify:internal
```

## 内测部署配置

部署前必须配置：

- `SECRET_KEY`：JWT 签名密钥，必须使用强随机值。
- `CORS_ORIGINS`：内测前端域名，例如 `https://internal.example.com`。
- `DEEPSEEK_API_KEY`：AI 生成使用的密钥。
- `VITE_API_BASE_URL`：前端访问后端 `/api` 的地址，例如 `https://api.example.com/api`。
- `VITE_ENABLE_MOCK_FALLBACK=false`：内测环境默认关闭本地 mock fallback。

可以从 `.env.example` 复制配置模板。生产构建时，前端变量需要在构建环境中提供。

## 当前 MVP 范围

保留：

- 注册登录与开发登录。
- 创建项目、选择创作类型和官方写作 Skill。
- 趋势输入、Agent 产物生成与确认。
- 章节编辑与项目内 Word 导出。
- 模拟订阅提示。

暂缓：

- 真实支付和完整计费系统。
- 复杂 Skill 编排器。
- 自动化任务系统。
- 多人协作。
- 生产监控大盘。

## 内测支付策略

当前订阅流程是模拟开通，不会真实扣款。支付页必须显示“内测模拟开通”和“不会发起真实扣款”。正式收费上线前，需要接入真实支付网关、订单存储、回调验签、重复通知处理和退款/异常订单处理。

## 验收清单

完整内测清单见 `docs/internal-testing-checklist.md`。最低要求：

- `npm run build` 退出码为 `0`。
- `python -m pytest` 全部通过。
- `scripts/verify_core_flows.py` 通过。
- `/api/health` 返回 `{"status":"ok"}`。
- 新账号能完成注册、创建项目、AI 生成、确认产物、保存章节、导出 Word 和模拟订阅开通。
