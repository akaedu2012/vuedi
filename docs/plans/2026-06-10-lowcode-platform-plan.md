# 低代码平台 — 实现计划

> 日期: 2026-06-10
> 关联设计: docs/plans/2026-06-10-lowcode-platform-design.md

## 执行顺序

按依赖关系分为 6 个阶段，每阶段内的任务可并行。

---

## Phase 1: 项目脚手架搭建

### Task 1.1 — 初始化前端项目 (Vue 3 + Vite)
- `npm create vite@latest frontend -- --template vue-ts`
- 安装依赖：vue-router, pinia, element-plus, vuedraggable@next, monaco-editor
- 配置 Vite（路径别名 @/ → src/）
- 创建基础目录结构
- 配置 Element Plus 按需导入（或全量引入）
- **验证**：`npm run dev` 启动成功，Element Plus 组件可用

### Task 1.2 — 初始化后端项目 (NestJS)
- `npx @nestjs/cli new backend`
- 安装依赖：@nestjs/typeorm, typeorm, sqlite3, @nestjs/jwt, @nestjs/passport, passport, passport-jwt, bcrypt, class-validator, class-transformer
- 配置 TypeORM + SQLite 连接
- 创建基础模块目录结构
- **验证**：`npm run start:dev` 启动成功，数据库文件生成

### Task 1.3 — 前端路由 + 布局骨架
- 创建 `/login`, `/register`, `/projects`, `/editor/:projectId`, `/preview/:pageId`, `/runtime/:pageId` 路由
- 创建基础布局组件（AppLayout.vue）
- 路由守卫（未登录跳转 /login）
- **验证**：各路由页面可访问，路由守卫生效

### Task 1.4 — 后端数据库实体 + 基础 CRUD
- 创建 User, Project, Page, DataSource 4 个 Entity
- 创建对应的 Module/Controller/Service
- 配置 TypeORM migrations 或 synchronize
- **验证**：数据库表自动创建，curl 测试 CRUD 端点返回正确数据

---

## Phase 2: 认证系统

### Task 2.1 — 后端注册/登录 API
- AuthModule：POST /auth/register, POST /auth/login
- JWT 策略配置（secret, 7 天过期）
- bcrypt 密码加密（12 rounds）
- GET /auth/profile（需 JWT）
- **验证**：注册 → 登录获取 token → 携带 token 访问 /auth/profile 成功

### Task 2.2 — 前端登录/注册页面
- LoginPage.vue（Element Plus 表单）
- RegisterPage.vue
- authStore（Pinia）：存储 token、用户信息、登录状态
- axios 拦截器（自动附加 token，401 跳转登录）
- **验证**：注册 → 登录 → token 存储 → 自动跳转 /projects

---

## Phase 3: 组件注册 + 画布引擎

### Task 3.1 — 组件注册机制
- 定义 ComponentDefinition 类型
- 实现 componentRegistry（组件元数据 + 懒加载 renderer/configPanel）
- 注册 5 个基础组件 + 表单容器组件
- **验证**：可遍历 registry 获取所有组件列表

### Task 3.2 — 编辑器 Store + 组件 Schema 操作
- editorStore：pageSchema, selectedComponentId, addComponent, removeComponent, updateComponentProp, moveComponent
- 唯一 ID 生成（nanoid）
- 组件树扁平化/嵌套操作
- **验证**：store 单元测试：add → select → updateProp → remove 全流程

### Task 3.3 — 三栏编辑器布局
- EditorPage.vue：左（组件面板）+ 中（画布）+ 右（属性面板）
- 拖拽从组件面板到画布（vuedraggable 实现）
- 画布点击选中组件 → 右侧显示属性配置
- **验证**：拖拽组件到画布 → 点击选中 → 右侧面板显示

### Task 3.4 — 画布渲染引擎
- CanvasRenderer.vue：递归渲染组件树
- 动态组件渲染（component :is 根据 type 渲染对应 renderer）
- 选中态高亮边框
- **验证**：画布中组件正确渲染，选中态显示

### Task 3.5 — 属性配置面板
- 根据选中组件 type 动态加载 ConfigPanel
- InputConfig, SelectConfig, TextConfig, ButtonConfig, TableConfig
- 双向绑定修改 schema props
- **验证**：修改属性 → 画布实时更新

### Task 3.6 — 撤销/重做
- 命令模式：Command { execute, undo }
- AddComponentCommand, RemoveComponentCommand, UpdatePropCommand
- 历史栈（最多 50 步）
- Ctrl+Z / Ctrl+Y 快捷键
- **验证**：拖入组件 → Ctrl+Z 撤销 → Ctrl+Y 重做

### Task 3.7 — 画布网格吸附 + 删除/复制
- 8px 网格背景
- 拖拽时组件位置吸附到网格
- 右键菜单：删除、复制组件
- **验证**：拖拽自动对齐，右键菜单可用

---

## Phase 4: 项目 + 页面管理

### Task 4.1 — 后端 Project CRUD API（带权限）
- 完善 ProjectController：create, findAll(用户自己的), findOne, update, delete
- 权限校验：只能操作自己的项目
- **验证**：创建项目 → 列表只看到自己的 → 删除成功

### Task 4.2 — 后端 Page CRUD + Schema 存储 API
- PageController：CRUD + PUT schema + POST publish
- Schema 以 JSON 类型存储（SQLite TEXT 列 + TypeORM transformer）
- **验证**：创建页面 → 保存 schema → 读取 schema 一致

### Task 4.3 — 前端项目列表页
- ProjectsPage.vue：卡片列表 + 新建弹窗
- 点击进入编辑器
- projectStore（Pinia）
- **验证**：创建项目 → 列表显示 → 点击进入编辑器

### Task 4.4 — 编辑器保存/加载
- 编辑器顶部工具栏：保存按钮、页面名称
- 调用后端 API 保存/加载 pageSchema
- 自动保存（debounce 2 秒）
- **验证**：编辑 → 保存 → 刷新 → 重新加载 schema 一致

---

## Phase 5: 页面预览 + 运行时渲染

### Task 5.1 — 运行时渲染引擎
- RuntimePage.vue：纯渲染模式（无编辑功能）
- 复用组件 renderer，去掉编辑态交互
- 表单组件渲染为真实 Element Plus 组件
- **验证**：访问 /runtime/:pageId 页面正确渲染

### Task 5.2 — 预览页
- PreviewPage.vue：嵌入运行时渲染 + 设备尺寸切换（PC/平板/手机）
- **验证**：编辑器 → 点击预览 → 切换设备尺寸正常

---

## Phase 6: 动态数据源

### Task 6.1 — 后端 DataSource CRUD API
- DataSourceController：CRUD + test 端点
- 测试连接：POST test 时尝试请求配置的 baseUrl
- **验证**：创建 REST API 数据源 → 测试连接成功/失败

### Task 6.2 — 后端数据代理
- ProxyController：POST /proxy/:dataSourceId/:endpoint
- 根据数据源配置转发请求，附加 headers
- **验证**：配置真实 API 数据源 → 代理请求返回数据

### Task 6.3 — 表格组件数据绑定
- TableConfig 面板添加数据源选择 + 列配置
- RuntimeRenderer 中表格加载数据源数据
- 支持分页
- **验证**：绑定数据源 → 预览页面表格显示真实数据

### Task 6.4 — 前端数据源管理页
- 在项目设置中管理数据源
- DataSourcePage.vue：列表 + 新建/编辑弹窗 + 测试连接
- **验证**：创建数据源 → 测试连接 → 列表显示

---

## 任务总览

| 阶段 | 任务数 | 预估时间 |
|------|--------|----------|
| Phase 1: 脚手架 | 4 | 30 min |
| Phase 2: 认证系统 | 2 | 20 min |
| Phase 3: 编辑器核心 | 7 | 1.5 h |
| Phase 4: 项目管理 | 4 | 40 min |
| Phase 5: 预览+运行时 | 2 | 20 min |
| Phase 6: 数据源 | 4 | 40 min |
| **合计** | **23** | **~4 h** |

---

## 执行模式

请选择执行方式：

- **A) 子代理驱动（推荐）** — 我逐个派发子代理执行任务，TDD 方式，每步自动 review
- **B) 手动执行** — 我输出每个任务的详细代码和命令，你自行执行
