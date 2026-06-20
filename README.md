# 红文织梦 / 萤火红文

红文织梦是一套面向网文作者和短剧编剧的 AI 创作工具，包含本地命令行创作助手和 Web 写作工作台。当前 `novel-website` 目录是正在准备公开试用的前后端应用。

## 项目结构

- `novel.py`：命令行创作助手入口。
- `knowledge_base/`：题材、热书和写作知识库。
- `novel-website/`：Web 版本，包含 Vite 前端、FastAPI 后端、Docker Compose 配置和内测清单。
- `scratch/`：临时验证脚本和实验文件。

## 本地命令行

```bash
python novel.py
```

常用命令：

- `init`：初始化新作品。
- `write 1`：生成指定章节。
- `export`：导出 Word 文档。
- `status`：查看当前作品状态。
- `trend fetch`：刷新趋势数据。

## Web 内测

进入 Web 项目：

```bash
cd novel-website
```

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

内测部署前请阅读：

- `novel-website/README.md`
- `novel-website/MVP_DELIVERY.md`
- `novel-website/docs/internal-testing-checklist.md`

## 内测上线要求

- 前端构建必须成功，退出码为 `0`。
- 首页所有体验入口必须进入 `/kongzhitai/`，不能跳到 `localhost`。
- 模拟支付页必须明确标注“内测模拟开通”，避免误解为真实扣款。
- 部署环境必须显式配置 `SECRET_KEY`、`CORS_ORIGINS`、`DEEPSEEK_API_KEY` 和前端 `VITE_API_BASE_URL`。
- 目标服务器启动后，`/api/health` 应返回 `{"status":"ok"}`。

## 安全提示

不要提交真实 API Key、JWT 密钥、数据库密码或生产 `.env` 文件。内测可以保留模拟支付，但正式收费上线前必须接入真实支付网关、回调验签和订单状态校验。
