# 萤火红文后端说明

## 运行产物边界

后端以 FastAPI、SQLAlchemy 和 Alembic 为主。正式环境应通过数据库连接配置和迁移脚本初始化结构，不应依赖本地 SQLite 运行库。

以下文件属于本地开发、测试或抓取调试产物，已经加入忽略规则，不作为交付资产：

- `*.db`、`test_*.db`、`verify_flows.db`
- `book_list_output.txt`
- `decrypted_books.txt`
- `homepage_lists.txt`
- `homepage_state.json`
- `initial_state.json`
- `raw_initial_state.txt`
- `rank.html`
- `font.woff2`
- `exports/`

说明：`novel.db` 历史上已经被版本库跟踪，因此 `.gitignore` 不会自动移除它的已跟踪变更。若要彻底清理交付面，应在单独提交中将它迁出版本库或恢复为明确的种子库，并避免把本地运行数据混入功能提交。

## 验证命令

```bash
.venv\Scripts\python.exe -m pytest
.venv\Scripts\python.exe -W ignore scripts\verify_core_flows.py
```
