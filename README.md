# 物流管理系统前端（Vue 3 + Pinia + Element Plus）

该项目基于 Vue 3、Vite、Pinia、Vue Router、Axios、ECharts、Element Plus 构建，并增加了 `postcss-px-to-viewport`、`@vueuse/core` 等插件以支持移动端适配与响应式增强。项目按照README指引自动生成，默认使用 Mock 数据，可随时对接真实后端 API 或 WebSocket。

## 使用说明

```bash
# 安装依赖
npm install

# 本地开发
npm run dev

# 生产构建
npm run build

# 预览构建产物
npm run preview
```

> 如果需要使用 Mock，请结合 `mock/index.js` 中的数据结构对接 `vite-plugin-mock` 或自建本地服务。

## 目录结构

```
logistics-admin/
├── public/
│   └── index.html          # 应用入口模板
├── src/
│   ├── api/                # Axios 请求封装与业务接口
│   ├── assets/             # 静态资源
│   ├── components/         # 可复用组件（按钮、表单、表格等）
│   ├── directives/         # 自定义指令（权限控制）
│   ├── layouts/            # 后台与大屏布局
│   ├── pages/              # 业务页面（登录 / 仪表盘 / 订单等）
│   ├── router/             # 路由与守卫配置
│   ├── store/              # Pinia Store（登录态、应用配置）
│   ├── styles/             # SCSS 全局样式与变量
│   ├── utils/              # 通用工具方法
│   ├── App.vue             # 根组件
│   └── main.js             # 应用入口文件
├── mock/                   # Mock 数据示例
├── .env                    # 环境变量（项目标题、API 地址）
├── package.json
└── vite.config.js
```

## 核心特性
- **多端适配**：内置 `postcss-px-to-viewport`，自动转换布局尺寸，并提供 `.only-desktop / .only-mobile` 等辅助类快速适配 PC / 移动端。
- **登录与权限**：Pinia 管理 token / 角色 / 权限，路由守卫和 `v-permission` 指令双重控制。
- **实时权限刷新**：通过 WebSocket (`VITE_WS_BASE`) 监听权限更新，无需刷新页面即可生效。
- **业务模块**：订单、运单、仓储、司机车辆和统计报表页面已内置基础 CRUD 与图表展示。
- **系统管理**：新增用户、角色、操作日志等管理页，支持权限树配置、密码重置等功能示例。
- **告警中心**：告警筛选、静音、处理操作，以及指标概览示例。
- **大屏展示**：支持自动刷新、实时运单趋势、区域热力图、仓储吞吐量等可视化组件。
- **图表封装**：统一使用 ECharts，支持响应式缩放与窗口 resize 监听。
- **主题切换**：支持暗 / 亮主题、主色拾取器（会同步到 Element Plus 主题变量）。
- **样式体系**：SCSS 变量与混入、响应式工具与主题变量结合，风格切换更灵活。

## 对接后端
- 修改 `.env` 中的 `VITE_API_BASE` 指向真实后端地址。
- 修改 `.env` 中的 `VITE_WS_BASE` 以连接真实权限 WebSocket 通道。
- 在 `src/api` 中补齐接口路径、参数与响应处理。
- 若启用 Mock，可引入 `vite-plugin-mock` 并在开发环境加载 `mock/index.js` 内的数据。

## 后续扩展
- 扩充用户 / 角色管理页面。
- 增加操作日志、告警中心等模块。
- 对接实时 WebSocket 数据刷新，增强大屏动态效果。
- 引入服务端推送或消息总线，完成告警闭环处理流程。
