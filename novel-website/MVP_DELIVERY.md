# 萤火红文公开试用 MVP 交付说明

## 当前可验收链路

1. 注册或登录用户账号。
2. 在控制台创建项目，并锁定创作类型：`female_novel`、`male_novel`、`short_story`、`short_drama`。
3. 选择官方写作 Skill，运行 Agent 工作流。
4. 在写作台查看项目设定、分卷、章节、RAG 小抄和审批请求。
5. 对 Agent 产物执行“确认写入项目”或“退回重写”。
6. 章节有内容后导出 Word。
7. 模拟订阅流程显示内测提示，不发起真实扣款。

## 公开试用边界

- 生产环境必须关闭开发登录：`ENABLE_DEV_LOGIN=false`，前端不要开启 `VITE_ENABLE_MOCK_FALLBACK`。
- 模拟支付仅用于内测，页面必须显示“内测模拟激活”和“不会发起真实扣款”。
- 趋势、RAG、AI 调用失败时显示空状态或明确错误，不把本地示例伪装成真实结果。
- 免费用户受后端额度限制，超额时返回清晰的 429 提示。

## 发布前检查

```bash
python -m compileall novel-website/backend/app
cd novel-website
npm run build
cd backend
.venv\Scripts\python.exe -m pytest
.venv\Scripts\python.exe -W ignore scripts\verify_core_flows.py
```

`npm run verify:internal` 需要配置：

```bash
API_BASE_URL=https://your-domain.example/api
FRONTEND_URL=https://your-domain.example
```

## 已知可后置项

- 真实支付和完整订阅计费。
- 自动化页的后端任务系统。
- 复杂拖拽式 Skill 编排器。
- 多人协作和生产监控大盘。
