# 萤火写作 Alembic 数据库迁移与模型补齐设计规约

本文档旨在详述如何利用 Alembic 迁移工具重构“萤火写作”后端的数据库变更控制，完成新版 Agent 相关表的首次物理挂载，并清理失效的模型定义。

## 1. 背景与现状
系统近期为了引入 Agent 新流程（如对话、Agent 运行、物料生成、卡片审核等），在后端增加了 8 张新表。
* 之前曾尝试通过 `entities.py` 进行硬性表合并，但由于主键类型定义（`UUID str` vs `自增 int`）与旧有表产生冲突而废弃，残留了死代码。
* 目前的临时表挂载完全依赖 [main.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/main.py) 的应用启动生命周期中通过 `create_all` 动态创建，严重脱离了数据库版本演进的管控（Alembic），无法应用于多实例的生产环境部署。

---

## 2. 方案目标
1. **解耦启动逻辑**：剥离 [main.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/main.py) 在启动生命周期（Lifespan）中对 `init_db()` 的物理强制建表行为。
2. **规范迁移管理**：将 19 张物理表（含补齐的 `tool_calls` 工具调用记录表）统一归纳到 Alembic 控制版本库，从零生成初始迁移快照。
3. **保障测试一致性**：利用 Pytest 的全局 fixture，确保本地单元测试在运行前自动执行测试库的建表，且无需改动任何现存测试用例。
4. **清理遗留死代码**：安全删除已废弃且极易误导开发者的 [entities.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/models/entities.py)。

---

## 3. 详细设计与改动清单

### A. 模型层与死代码清理
* **[NEW] 补齐 `ToolCall` 数据库模型**：
  在 [agent_entities.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/models/agent_entities.py) 尾部追加 `ToolCall` 类的定义，包含 `run_id`、`tool_name`、`status`、`input`、`output` 和 `error`，实现工具调用历史痕迹的持久化。
* **[MODIFY] 导出更新**：
  更新 [models/__init__.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/models/__init__.py) 的导出列表（`__all__`），将 `ToolCall` 引入，使其能够被 Alembic 的 `env.py` 的 `from app.models import *` 正常装载。
* **[DELETE] 清理废弃死代码**：
  物理删除已经失效且容易引发模型注册冲突的 [entities.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/models/entities.py) 文件。

### B. 生命周期与应用启动解耦
* **[MODIFY] 剥离自动建表**：
  修改 [main.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/app/main.py) 的 `lifespan` 钩子，删除 `await init_db()`，使 FastAPI 启动时成为纯粹的业务挂载，仅在启动时自动播种（Seed）官方工作流流程数据。
  
  ```python
  @asynccontextmanager
  async def lifespan(app: FastAPI):
      # Startup - 不再执行自动建表，但依然播种默认工作流
      async with async_session_factory() as session:
          await seed_official_workflows(session)
      trends_task = None
      if os.getenv("DISABLE_TRENDS_SCHEDULER") != "1":
          trends_task = asyncio.create_task(schedule_trends_crawler())
      yield
      # Shutdown
      ...
  ```

### C. 自动化测试套件兼容
* **[NEW] 全局测试 Fixture 管理 [conftest.py](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/backend/tests/conftest.py)**：
  创建 Pytest 全局配置文件，配置会话级（Session）前置异步建表 fixture，确保在 pytest 收集完用例开始运行的第一时间，动态在测试库（如 `test_agent.db` 或 `test_flows.db`）中将 19 张表构建完毕。
  
  ```python
  import pytest
  from app.database import init_db
  
  @pytest.fixture(scope="session", autouse=True)
  async def setup_test_database():
      # 全局前置：在 pytest 启动测试最前端，动态建立测试所需的全部物理表
      await init_db()
      yield
  ```

---

## 4. 迁移生成与升级流程

当上述代码改动实施后，团队应遵循以下流程进行首次数据库的重置与迁移初始化：

1. **物理清空旧数据库**：
   删除开发环境下残留的所有本地 SQLite 库文件：
   ```bash
   rm backend/novel.db
   ```
2. **执行自动探测并生成初始迁移脚本**：
   ```bash
   cd backend
   .venv\Scripts\alembic revision --autogenerate -m "initial_agent_schema"
   ```
   *此步骤会在 `alembic/versions/` 下创建带有时间戳的版本控制 Python 文件，记录全部 19 张表的 `op.create_table` 语句。*
3. **完成首次数据库迁移构建**：
   ```bash
   .venv\Scripts\alembic upgrade head
   ```
   *运行后，系统将从零将 19 张表在新版数据库文件中创建好，并附加创建 `alembic_version` 版本标志表。*

---

## 5. 验证方案与成功指标
1. **本地单元测试通过**：
   在 `backend` 目录下运行 `$env:PYTHONPATH="."; .venv\Scripts\pytest`，测试套件能够通过 Pytest 钩子正常生成临时库并完成全套 Agent/支付/趋势测试，且无任何由于 `no such table` 或主键冲突导致的失败。
2. **自动升级验证**：
   在清空数据库文件后，通过外部运行 `alembic upgrade head`，成功无报错地从零创建全部表，且通过 SQLite 查看工具或 Python 指令确认 `workflow_definitions` 等新表均已存在。
