# 前端开发日志

## 2026-12-04 — Vue 工程与 API 契约草案

- 进度：建立 Vue 3/Vite/TypeScript 工程基线；新增公开站点和后台 CMS 的 OpenAPI 3 草案。
- 变更：动态路由壳、暗色品牌起始页、路由占位页、Vue Query/Pinia 插件、`@` 路径别名、Vite `/api` 与 `/media` 开发代理。
- 资源：删除 Vite 默认 logo、hero、counter 和空模板内容。尚未迁移任何旧素材，等待 `docs/assets/` 白名单。
- API：草案 `docs/api/openapi.yaml`，版本 `0.1.0-draft`；等待主协调者和后端确认后冻结。
- 验证：`npm run type-check`、`npm run build` 通过；`npx --yes @redocly/cli lint docs/api/openapi.yaml` 验证结构有效，剩余 22 条非阻断 warning（Tag description/license 元信息及若干管理端未显式列出 4xx 响应）。
- 提交：`1182f0d docs(素材): 完成前端素材引用与迁移审计`；`61f0dbd feat(前端): 初始化Vue工程并提交API契约草案`。
- 风险/下一步：未获批媒体来源前不复制图像。下一步按 OpenAPI 审阅意见完成合同冻结，再实现公共页面组件和 API client。
