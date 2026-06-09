# 设计规格说明书：双管齐下根治 Windows 环境下后端中文乱码问题

本设计文档旨在解决红文织梦项目在 Windows 环境下运行时，因 Python 解释器在默认的 GBK 环境下误解 UTF-8 源代码，导致后端工作流文案及 API 响应出现大范围乱码的问题。

## 1. 背景与原因分析

* **现象**：在 Windows 端（尤其以 `gbk` 代码页为主的命令行）启动后端服务或 `novel.py` CLI 时，多处中文输出及写入数据库的数据变成乱码。
* **原因**：后端 `.py` 源文件均为无 BOM 的 UTF-8 编码。在 Windows 下，若未指定编译选项，Python 默认采用系统的默认代码页（`gbk`）来解析源文件。由于没有文件编码声明，源代码中的硬编码中文字符串常量（如工作流步骤名称 `"核心设定"` 等）被解析为乱码，写入 SQLite 数据库或通过 API 输出后造成乱码污染。

---

## 2. 设计方案与修改范围

本方案采取“双管齐下”的策略，同时通过**源码级编码声明**与**启动环境强制指定**解决乱码，保证最大的跨平台兼容性。

### 2.1 源码文件头部编码声明

在以下所有包含中文硬编码、提示词或文案的 `.py` 文件首行，添加统一的编码声明 `# -*- coding: utf-8 -*-`，迫使 Python 在任何平台下编译该源文件时均采用 UTF-8 方式：

1. **核心控制 CLI**：
   * [novel.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel.py)
2. **后端配置与 API**：
   * [backend/app/config.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/config.py)
   * [backend/app/api/agent.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/api/agent.py)
   * [backend/app/api/artifacts.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/api/artifacts.py)
   * [backend/app/api/projects.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/api/projects.py)
   * [backend/app/api/trends.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/api/trends.py)
3. **后端业务与 Agent 工作流核心**：
   * [backend/app/services/agent_runtime.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/services/agent_runtime.py)
   * [backend/app/services/ai_service.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/services/ai_service.py)
   * [backend/app/services/crawler.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/services/crawler.py)
   * [backend/app/services/export_service.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/services/export_service.py)
   * [backend/app/services/model_provider.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/services/model_provider.py)
   * [backend/app/services/rag_service.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/services/rag_service.py)
   * [backend/app/services/workflows.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/services/workflows.py)
4. **运行与测试用例**：
   * [backend/scripts/verify_core_flows.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/scripts/verify_core_flows.py)
   * [backend/tests/test_agent_runtime.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/tests/test_agent_runtime.py)
   * [backend/tests/test_export.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/tests/test_export.py)

### 2.2 启动脚本环境变量注入

通过修改红文织梦的主控制台启动文件，显式声明环境变量 `PYTHONUTF8=1`，使子进程运行的 Python 自动强制运行在 UTF-8 Mode 下：

1. **PowerShell 启动脚本 [hongwen.ps1](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/hongwen.ps1)**：
   * 变更内容：在执行具体的 python 启动命令之前，增加这一句：
     ```powershell
     $env:PYTHONUTF8 = "1"
     ```
2. **批处理启动脚本 [hongwen.bat](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/hongwen.bat)**：
   * 变更内容：在执行具体的 python 启动命令之前，增加这一句：
     ```cmd
     set PYTHONUTF8=1
     ```

---

## 3. 验证与数据库刷新方案

1. **刷新乱码数据库**：
   * 由于已写入的乱码保存在本地的数据库文件中（如 `novel.db` / `test_agent.db` 等）。
   * 在上述修复实施后，需重新在命令行通过交互运行初始化：`python novel.py` 选择 `init` (采纳或手动重新创建设定)；
   * 或确保后端自动触发 `seed_official_workflows(session)` 重新写入数据库。数据库中的乱码官方步骤将因重新写入正确的 UTF-8 内存字符而被清除修复。
2. **接口测试**：
   * 登录系统，在前端交互控制台发起任意工作流。
   * 通过接口（例如 `/api/workflows`）检查 JSON 响应内容，确认步骤名称等“Agent工作流文案”不再含有特殊乱码字符，完美呈现为可读的中文。
