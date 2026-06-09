# 萤火写作 - 补充功能（开发登录与 Word 导出）设计 Spec

本设计文档旨在明确并定义萤火写作近期补充的功能模块：一键开发登录（`dev-login`）以及小说工作台内的 Word 导出服务。同时说明如何继续隐藏硬删除与订阅支付相关的交互。

---

## 1. 目标与背景

- **开发一键登录**：本地调试与开发验证中，注册与验证码服务（或密码策略）会增加交互负担。需提供测试账号的免密快速通道，以便于前后端本地闭环测试。
- **项目 Word 导出**：导出小说大纲及正文是核心的创作成品产出，前端工作台目前直接请求的路径为 `POST /api/projects/{project_id}/export/word`，而后端仅提供了 `POST /api/export/word`，二者未对齐。
- **隐藏硬删除与订阅支付**：当前为 MVP 阶段，硬删除的级联风险和支付流程非核心卡点，经前端代码库分析确认，前端 UI 目前不存在该两个入口。后端与前端需维持隐藏/空逻辑状态。

---

## 2. 系统设计

### 2.1. 一键开发登录 (dev-login)
为保证生产环境的绝对安全，该接口需设置多重环境校验。

- **Endpoint**: `POST /api/auth/dev-login`
- **Query Parameters**:
  - `role`: `str` (可选值为 `free` | `vip` | `premium`，默认值为 `vip`)
- **逻辑行为**:
  1. **环境拦截**：读取 `settings.DEBUG`、`ENV` 及 `ENABLE_DEV_LOGIN` 环境变量。当且仅当 `settings.DEBUG == True` 或 `ENV == "development"` 或 `ENABLE_DEV_LOGIN == "true"` 时，该路由被激活；否则立即抛出 `403 Forbidden` 异常。
  2. **角色匹配**：校验 `role` 是否在已定义的 `UserRole` 枚举中。如果传入非法的角色值，返回 `400 Bad Request`。
  3. **用户获取或创建**：
     - 在数据库中检索账号为 `dev_<role>@example.com` 的测试用户。
     - 若该测试用户不存在，则在 `users` 表中生成记录。昵称为 `测试用户(<role>)`，邮箱为 `dev_<role>@example.com`，密码设置为固定的随机/默认 Hash，`role` 设为对应的 `UserRole` 枚举值。
  4. **Token 生成与响应**：基于该测试用户的 ID 调用已有的 JWT 签名模块生成 Access Token，以符合 `TokenResponse` 的格式返回给前端。

### 2.2. 项目内导出 Word (Project Export)
将导出逻辑迁移至 `projects` 路由下，使其与前端呼应，支持单项目导出。

- **Endpoint**: `POST /api/projects/{project_id}/export/word`
- **Path Parameters**:
  - `project_id`: `int` (项目ID)
- **Query Parameters**:
  - `include_outline`: `bool` (可选，控制是否在导出的 Word 头部插入章节大纲，默认值为 `True`)
- **逻辑行为**:
  1. **权限校验**：通过依赖项 `get_current_active_user` 获取当前请求的用户 ID，校验目标项目 `project_id` 是否存在且所有者为当前用户。若校验失败，抛出 `404 Not Found` 或 `403 Forbidden`。
  2. **数据检索**：获取项目基本信息及旗下所有章节（`chapters` 表），结果按 `chapter_number` 字段进行升序排列。
  3. **Word 渲染生成**：将项目及章节的列表通过现有的 `export_to_word` 服务模块写入 Word 内存对象中并保存至后端的本地 `exports` 文件夹中。
  4. **数据流返回**：使用 FastAPI 的 `FileResponse` 返回导出的 `.docx` 二进制内容，并设置响应头为 `application/vnd.openxmlformats-officedocument.wordprocessingml.document`，触发前端的浏览器直接下载。

### 2.3. 硬删除与支付隐藏策略
- **硬删除**：前端交互中本身不提供删除项目的 UI 入口，后端不实现 `/api/projects/{project_id}/hard` 路由。
- **支付订阅**：前端的价格展示方案仅包含 `#subscribe` 静态锚点，不绑定支付动作，无支付弹窗，无需做任何 API 连接修改。控制台内的会员标识只做角色静态展示（“普通用户”、“基础版”、“专业版”）。

---

## 3. 接口数据结构示例

### 3.1. 一键登录响应 (`TokenResponse`)
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyIn0.xxx",
  "token_type": "bearer",
  "user": {
    "id": 2,
    "email": "dev_vip@example.com",
    "nickname": "测试用户(vip)",
    "role": "vip",
    "created_at": "2026-06-09T21:30:00"
  }
}
```

---

## 4. 验证与测试步骤

### 4.1. 自动与接口测试 (curl)
1. **测试开发登录（参数为 free）**
   ```bash
   curl -X POST "http://localhost:8000/api/auth/dev-login?role=free"
   ```
2. **测试项目 Word 导出（以导出的 token 请求）**
   ```bash
   curl -X POST "http://localhost:8000/api/projects/{project_id}/export/word?include_outline=true" \
     -H "Authorization: Bearer <Your_Dev_Token>" \
     --output test.docx
   ```

### 4.2. 手动流程核对
1. **控制台登录调试**：启动后端服务。点击控制台登录页的“一键测试登录”按钮，验证是否能够成功通过 `dev-login` API 免密快速登入，并默认渲染出正确的会员标志（如 VIP、Pro 等）。
2. **大纲/正文导出 Word 下载**：登录到特定项目内，点击导出 Word 按钮，观察浏览器是否能够接收到后端发回的二进制 docx 数据，并在本地操作系统上顺利触发文件保存与开启查验。
