# 低代码平台 — 设计文档

> 日期: 2026-06-10
> 状态: 已确认

## 1. 产品概述

**VueDi** — 一个面向管理后台的轻量级低代码页面搭建平台。用户通过拖拽组件、配置属性，快速生成可用的管理后台页面。

### 核心流程
```
登录 → 项目列表 → 页面编辑器（拖拽 + 配置）→ 预览/发布 → 运行时渲染
```

---

## 2. 技术架构

```
┌─────────────────────────────────────────────┐
│                  Frontend                    │
│  Vue 3 + Pinia + Vue Router + Element Plus  │
│  vuedraggable (核心拖拽) + 自研画布引擎      │
│  Monaco Editor (JSON 配置编辑)              │
└──────────────────┬──────────────────────────┘
                   │ REST API (JSON)
┌──────────────────▼──────────────────────────┐
│                  Backend                     │
│  NestJS + TypeORM + SQLite + JWT Auth       │
│  Modules: Auth / Project / Page / DataSource │
└─────────────────────────────────────────────┘
```

### 前端技术选型
| 技术 | 用途 |
|------|------|
| Vue 3 + Composition API | 框架 |
| Pinia | 状态管理 |
| Vue Router | 路由 |
| Element Plus | UI 组件库 |
| vuedraggable | 组件列表 ↔ 画布拖拽 |
| Monaco Editor | JSON/代码编辑器 |
| Vite | 构建工具 |

### 后端技术选型
| 技术 | 用途 |
|------|------|
| NestJS | 后端框架 |
| TypeORM | ORM |
| SQLite | 数据库 |
| JWT (passport-jwt) | 认证 |
| bcrypt | 密码加密 |
| class-validator | 参数校验 |

---

## 3. 前端架构

### 3.1 路由设计
```
/login              — 登录页
/register           — 注册页
/projects           — 项目列表
/editor/:projectId  — 页面编辑器
/preview/:pageId    — 页面预览
/runtime/:pageId    — 运行时页面渲染
```

### 3.2 编辑器布局（三栏）
```
┌──────────┬──────────────────┬──────────────┐
│ 组件面板  │     画布区域      │  属性配置面板  │
│ (左侧)   │   (中间)         │  (右侧)       │
│          │                  │              │
│ 基础组件  │  拖入组件→       │  选中组件属性  │
│ ·输入框  │  实时渲染预览     │  label       │
│ ·选择器  │                  │  required    │
│ ·文本    │                  │  placeholder │
│ ·按钮    │                  │  ...         │
│ ·表格    │                  │              │
│          │                  │              │
│ 容器组件  │  吸附/对齐网格   │  页面级配置   │
│ ·表单    │                  │              │
└──────────┴──────────────────┴──────────────┘
```

### 3.3 组件协议（JSON Schema）
每个组件遵循统一协议：
```json
{
  "id": "uuid",
  "type": "input|select|text|button|table|form",
  "props": {
    "label": "用户名",
    "placeholder": "请输入",
    "required": true,
    "fieldName": "username"
  },
  "style": {
    "width": "100%",
    "marginBottom": "16px"
  },
  "children": []
}
```

### 3.4 画布引擎（自研部分）
- **网格吸附**：组件拖入时自动吸附到 8px 网格
- **容器嵌套**：表单容器可包含子组件，子组件在容器内排列
- **选择态**：点击组件高亮，显示操作手柄（移动、复制、删除）
- **撤销/重做**：基于命令模式的 undo/redo 栈

### 3.5 状态管理（Pinia Store）
```
editorStore
├── pageSchema: PageSchema        // 当前页面完整 schema
├── selectedComponentId: string   // 当前选中组件
├── componentList: ComponentDef[] // 可选组件列表
├── history: Command[]            // 操作历史
├── historyIndex: number          // 当前历史位置
└── actions:
    ├── addComponent(type, parentId, index)
    ├── removeComponent(id)
    ├── updateComponentProp(id, key, value)
    ├── moveComponent(id, parentId, index)
    ├── undo()
    └── redo()
```

---

## 4. 后端架构

### 4.1 数据库设计

```sql
-- 用户表
User {
  id: UUID PK
  username: string UNIQUE
  email: string UNIQUE
  passwordHash: string
  createdAt: datetime
  updatedAt: datetime
}

-- 项目表
Project {
  id: UUID PK
  name: string
  description: string
  userId: UUID FK → User
  createdAt: datetime
  updatedAt: datetime
}

-- 页面表
Page {
  id: UUID PK
  name: string
  projectId: UUID FK → Project
  schema: JSON        -- 页面组件树 JSON
  status: enum(draft, published)
  publishedAt: datetime
  createdAt: datetime
  updatedAt: datetime
}

-- 数据源表
DataSource {
  id: UUID PK
  name: string
  type: enum(rest_api, database)
  config: JSON         -- 连接配置
  projectId: UUID FK → Project
  createdAt: datetime
  updatedAt: datetime
}
```

### 4.2 API 模块

| 模块 | 端点 | 说明 |
|------|------|------|
| **Auth** | `POST /auth/register` | 注册 |
| | `POST /auth/login` | 登录 → 返回 JWT |
| | `GET /auth/profile` | 获取当前用户 |
| **Project** | `CRUD /projects` | 项目增删改查 |
| **Page** | `CRUD /projects/:pid/pages` | 页面增删改查 |
| | `PUT /projects/:pid/pages/:id/schema` | 更新页面 schema |
| | `POST /projects/:pid/pages/:id/publish` | 发布页面 |
| **DataSource** | `CRUD /projects/:pid/datasources` | 数据源管理 |
| | `POST /projects/:pid/datasources/:id/test` | 测试连接 |

### 4.3 权限模型
- JWT Token 认证
- 用户只能操作自己的项目和页面
- 页面运行时渲染为公开访问（可配置权限）

---

## 5. 动态数据源设计

### 5.1 REST API 数据源
```json
{
  "type": "rest_api",
  "config": {
    "baseUrl": "https://api.example.com",
    "headers": { "Authorization": "Bearer xxx" },
    "endpoints": {
      "list": { "method": "GET", "path": "/users", "params": {} },
      "create": { "method": "POST", "path": "/users" }
    }
  }
}
```

### 5.2 表格组件数据绑定
表格组件 props 中声明数据源：
```json
{
  "type": "table",
  "props": {
    "dataSourceId": "uuid",
    "endpoint": "list",
    "columns": [
      { "key": "name", "title": "姓名" },
      { "key": "email", "title": "邮箱" }
    ]
  }
}
```
运行时渲染时，后端代理请求数据源并返回数据，避免跨域问题。

---

## 6. 组件注册机制

```typescript
// 组件注册（前端）
const componentRegistry = {
  input: {
    name: '输入框',
    icon: 'input',
    category: 'form',
    defaultProps: { label: '输入框', placeholder: '请输入', required: false },
    renderer: () => import('@/components/designer/InputRenderer.vue'),
    configPanel: () => import('@/components/designer/InputConfig.vue'),
  },
  select: { /* ... */ },
  text: { /* ... */ },
  button: { /* ... */ },
  table: { /* ... */ },
  form: { /* 容器组件 */ },
}
```

---

## 7. 非功能需求

- **响应式**：编辑器不支持移动端（桌面优先），运行时页面支持响应式
- **性能**：页面 schema < 500KB 时编辑操作 < 50ms 响应
- **安全**：JWT 过期时间 7 天，密码 bcrypt 12 rounds
- **可扩展**：新增组件只需注册到 componentRegistry
```

