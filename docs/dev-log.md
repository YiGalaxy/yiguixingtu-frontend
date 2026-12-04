# 前端开发日志

## 2026-12-04 — Vue 工程与 API 契约草案

- 进度：建立 Vue 3/Vite/TypeScript 工程基线；新增公开站点和后台 CMS 的 OpenAPI 3 草案。
- 变更：动态路由壳、暗色品牌起始页、路由占位页、Vue Query/Pinia 插件、`@` 路径别名、Vite `/api` 与 `/media` 开发代理。
- 资源：删除 Vite 默认 logo、hero、counter 和空模板内容。尚未迁移任何旧素材，等待 `docs/assets/` 白名单。
- API：草案 `docs/api/openapi.yaml`，版本 `0.1.0-draft`；等待主协调者和后端确认后冻结。
- 验证：`npm run type-check`、`npm run build` 通过；`npx --yes @redocly/cli lint docs/api/openapi.yaml` 验证结构有效，剩余 22 条非阻断 warning（Tag description/license 元信息及若干管理端未显式列出 4xx 响应）。
- 提交：`1182f0d docs(素材): 完成前端素材引用与迁移审计`；`61f0dbd feat(前端): 初始化Vue工程并提交API契约草案`。
- 风险/下一步：未获批媒体来源前不复制图像。下一步按 OpenAPI 审阅意见完成合同冻结，再实现公共页面组件和 API client。

## 2026-12-04 — API 契约冻结候选

- 变更：增加 CSRF bootstrap `GET /api/admin/auth/csrf`；管理员消息 PATCH 要求至少传 `status` 或 `adminNote`；补全公开分类、标签/分类 CRUD、媒体删除、消息处理、公开/管理评论字段隔离、强类型首页配置和文章列表摘要 DTO。
- 契约：OpenAPI `0.1.0-draft`，已由主协调者审阅同意冻结；含公开文章/分类/评论/留言、管理员认证/文章/分类标签/媒体/互动/站点设置/仪表盘。
- 验证：Redocly 结构有效；23 项建议性 warning，主要是部分管理操作未显式重复声明 4xx 响应及文档 tag/license 元信息。
- 提交：待契约增量提交后回填 hash。
- 下一项工作：主协调者同步冻结契约至后端；前端开始实现类型化 API client 和首页/列表垂直功能。
