# 前端开发日志

## 2026-12-04 — Vue 工程与 API 契约草案

- 进度：建立 Vue 3/Vite/TypeScript 工程基线；新增公开站点和后台 CMS 的 OpenAPI 3 草案。
- 变更：动态路由壳、暗色品牌起始页、路由占位页、Vue Query/Pinia 插件、`@` 路径别名、Vite `/api` 与 `/media` 开发代理。
- 资源：删除 Vite 默认 logo、hero、counter 和空模板内容。尚未迁移任何旧素材，等待 `docs/assets/` 白名单。
- API：契约 `docs/api/openapi.yaml`，版本 `0.1.0-draft`，主协调者评审冻结；提交 `dd18364`。
- 验证：`npm run type-check`、`npm run build` 通过；`npx --yes @redocly/cli lint docs/api/openapi.yaml` 验证结构有效，剩余 23 条非阻断 warning（Tag description/license 元信息及若干管理端未显式列出 4xx 响应）。
- 提交：`1182f0d docs(素材): 完成前端素材引用与迁移审计`；`61f0dbd feat(前端): 初始化Vue工程并提交API契约草案`。
- 风险/下一步：未获批媒体来源前不复制图像。API 契约已冻结，继续完成公开页和 API client。

## 2026-12-04 — API 契约冻结候选

- 变更：增加 CSRF bootstrap `GET /api/admin/auth/csrf`；管理员消息 PATCH 要求至少传 `status` 或 `adminNote`；补全公开分类、标签/分类 CRUD、媒体删除、消息处理、公开/管理评论字段隔离、强类型首页配置和文章列表摘要 DTO。
- 契约：OpenAPI `0.1.0-draft`，已由主协调者审阅同意冻结；含公开文章/分类/评论/留言、管理员认证/文章/分类标签/媒体/互动/站点设置/仪表盘。
- 验证：Redocly 结构有效；23 项建议性 warning，主要是部分管理操作未显式重复声明 4xx 响应及文档 tag/license 元信息。
- 提交：`dd18364 docs(api): 冻结前后端接口契约草案`。
- 下一项工作：主协调者已同步冻结契约至后端；前端继续实现类型化 API client 和公开功能。

## 2026-12-04 — 公开博客列表与筛选

- 变更：添加共享公开站点导航/页脚、文章列表、分类查询、关键词/阅读时长/排序/分页 query state、加载骨架、空态、错误重试和 API 错误类型。
- 素材：只复制 `hard-assets.csv` 白名单中的 9 个实际引用硬性 UI 文件，逐文件校验 SHA-256；记录于 `docs/assets/migrated-hard-assets.csv`。品牌和来源图的最终许可仍须负责人复核；文章封面/角色/图库候选没有迁入静态资源。
- 测试：`npm run type-check`、`npm run build`、`npm run test:unit` 通过（2 个测试文件、6 项测试）。Playwright 用契约响应模拟 `/api/categories` 与 `/api/posts`，验证分类选择、搜索 URL 状态、文章卡片、桌面/390px 窄屏与控制台；窄屏 `scrollWidth=390`，console 0 error/warning。真实服务端未在 5174 启动，独立请求时代理返回 502，列表显示重试错误态。
- 提交：`26def74 feat(博客): 完成文章筛选和分页列表`。
- 下一步：接入文章详情和评论页，再实现联系表单、登录与管理端；等待后端服务可联调。

## 2026-12-04 — 文章详情与评论垂直切片

- 变更：文章详情通过冻结 API 读取正文/封面/引用/标签；添加审核通过评论列表和待审评论提交表单；Markdown 使用 Marked 渲染并以 DOMPurify 白名单清理；API client 对写请求先获取 CSRF token 并发送 `X-XSRF-TOKEN`。
- 依赖：加入 `dompurify@^3.5.1`，lockfile 锁定实际解析版本；不把 Markdown HTML 未清理地输出。
- 测试：`npm run type-check`、`npm run build`、`npm run test:unit` 通过（3 个测试文件、8 项测试，含脚本和危险属性清理）。Playwright API mock 验证文章标题/元信息/Markdown/评论显示，危险 `<script>` 和 `onerror` 属性未出现在 DOM；模拟评论提交后显示“评论已提交，审核通过后将显示”。无后端时首次 CSRF bootstrap 返回 502；mock CSRF 后提交流程通过。
- 提交：`60dc944 feat(文章): 完成安全详情页和评论提交`。
- 风险/下一步：后端实际会话 cookie/CSRF 行为需要服务端联调；首页和文章页图片未审批或批准媒体 ID 前不静态迁入。

## 2026-12-04 — 管理员登录与文章管理

- 变更：新增管理员登录、登录态路由守卫、后台布局、文章列表/筛选/分页，以及文章创建和编辑表单；编辑器支持 Markdown 安全预览、草稿保存、发布、分类/标签关联和封面图上传。
- API：管理端写请求先获取 CSRF token 并携带 `X-XSRF-TOKEN`；封面以 `multipart/form-data` 上传，编辑文章保存 `coverMediaId`、`categoryId` 和 `tagIds`。
- 测试：`npm run type-check`、`npm run build`、`npm run test:unit` 通过（4 个测试文件、12 项测试）。API 单测覆盖登录、文章新建、发布与 multipart 封面上传；Playwright mock 检查文章列表、登录成功/失败、草稿保存后进入编辑路由、发布提示和封面上传结果。
- 浏览器限制：封面上传 mock 成功后返回 `/media/99/cover.webp`，预览请求因没有 mock 该媒体路径产生 404；页面已显示封面和成功状态。后端媒体 API 已实现，待实际服务联调验证真实响应和图片访问。
- 提交：本切片验证通过后提交。
- 浏览器补验：为 `/media/**` 加入有效图片响应 mock 后重新上传封面，页面显示预览，浏览器 console 0 error/0 warning。
- 提交：`4dd8176 feat(后台): 完成管理员登录和文章管理`。
- 风险/下一步：真实会话、CSRF 与文章/媒体 API 联调需后端服务运行；继续完善媒体库及站点其余可配置资源。

## 2026-12-04 — 关于页、联系表单与基础站点设置

- 变更：关于页读取公开站点配置并显示作者介绍、地区和社交链接；联系页提交 `source=contact` 的消息并显示服务端反馈；后台增加站点设置入口，可编辑首页标题/介绍、按钮、作者资料、邮箱和地区。
- API：公开消息按冻结契约写入 `/api/messages`；后台设置使用 `/api/admin/site-settings` GET/PUT，PUT 自动获取并携带 CSRF token。
- 测试：`npm run type-check`、`npm run build`、`npm run test:unit` 通过（4 个测试文件、14 项测试）。Playwright mock 验证联系表单提交反馈、关于页作者内容、后台读取/保存设置成功状态。
- 风险/下一步：站点设置页当前覆盖首页与作者基础字段；社交链接、页脚链接、图库和首页角色素材配置还需媒体库管理 UI 配合完成。真实服务端联调待后端环境启动。
- 提交：`74cd802 feat(站点): 完成关于联系与基础设置`。

## 2026-12-04 — 管理消息、评论审核、媒体库与完整站点配置

- 变更：新增联系消息收件箱（来源/状态筛选、状态更新、内部备注）、评论审核（通过/拒绝/垃圾标记）、媒体库（搜索、图片上传、删除）后台页面；站点设置扩展到社交链接、页脚链接、图库、首页角色对话和精选文章 slug，首页主按钮读取后台配置。
- API：对应冻结契约 `/api/admin/messages`、`/api/admin/comments`、`/api/admin/media`、`/api/admin/site-settings`，所有写请求遵循 CSRF token 流程。
- 测试：`npm run type-check`、`npm run build`、`npm run test:unit` 通过（4 个测试文件、17 项测试）。单测覆盖消息筛选/备注/状态、评论审核、媒体分页删除和 CSRF；Playwright mock 检查消息列表与状态操作、评论审核列表、媒体卡片、完整站点设置表单，console 0 error/0 warning。
- 风险/下一步：媒体删除引用冲突等边界由后端 API 返回，前端显示服务端错误；真实数据库、媒体存储与会话联调待完整 Docker 环境启动。
- 提交：`cb31fec feat(后台): 完成互动审核和媒体管理`。

## 2026-12-04 — 管理仪表盘

- 变更：`/admin` 提供文章、草稿、待审核评论和新消息统计及常用操作入口；侧边栏新增概览入口，统计卡片可跳转到相应管理页面。
- API：通过冻结的 `/api/admin/dashboard` 获取服务端聚合计数；评论和消息页面从仪表盘入口读取 query 筛选。
- 测试：`npm run type-check`、`npm run build`、`npm run test:unit` 通过（4 个测试文件、18 项测试）。Playwright mock 显示四项指标和导航入口，console 0 error/0 warning。
- 提交：`10cad9b feat(后台): 增加运营数据仪表盘`。

## 2026-12-04 — 前台配置内容渲染

- 变更：首页读取并显示后台设置的角色图片/对话、图库图片/说明和精选文章；公共页脚展示后台配置链接及站点名称。管理端相关筛选 query 可从仪表盘快捷入口直达。
- 测试：`npm run type-check`、`npm run build`、`npm run test:unit` 通过（4 个测试文件、18 项测试）。Playwright 以 mock 站点配置检查首页角色、图库、CTA、精选文章和页脚链接均正常渲染，console 0 error/0 warning。
- 提交：`5b834e3 feat(前台): 展示后台配置的站点内容`。

## 2026-12-04 — Compose 实际服务冒烟与 404 路由

- 变更：为不存在的路径增加正式 404 页面，未知后台路径回到受保护的仪表盘入口。
- 实际环境：Compose MySQL、Redis、Spring Boot 和 Nginx 均 healthy；Nginx `/`、`/blog`、`/about`、`/contact`、`/admin/login` 路由可访问，公共 API 返回成功。未登录访问 `/admin`、`/admin/settings` 会按守卫转到登录页。
- 首轮检查时：Compose 尚未配置初始管理员，后台写操作当时仅通过 mock 验收；后续运行环境补齐本机测试管理员后已继续进行真实 API 联调，详见统一验收记录。
- 提交：`3f7b5f4 fix(前台): 完善未知路径的404页面`；`e883c0f refactor(前端): 移除废弃占位页面`。

## 2026-12-04 — 当前版本统一验收记录

- 最新功能提交：`8bd82f6661cac25225b612318484dbfedec9aa1f feat(后台): 管理文章分类与标签`；随后以文档提交补录 SHA 并保持工作区干净。
- 自动检查：最新代码 `npm run type-check`、`npm run build` 和 `npm run test:unit` 全部通过；4 个测试文件共 21 项测试通过。
- Playwright mock：验证首页配置渲染、文章列表/详情、管理员登录、文章草稿与发布、封面上传、站点设置、消息收件箱及状态处理、评论审核、媒体库、仪表盘和分类/标签管理。分类关联删除冲突和标签读取/保存重试均显示可理解反馈；标签停用请求包含 `enabled:false`。390px taxonomy 页面 `scrollWidth=390`，正常流程 console 0 error/0 warning。
- Compose/Nginx 实测：前台 `/`、`/blog`、`/about`、`/contact`、`/admin/login` 和 404 路由正常；匿名访问 `/admin/taxonomy` 按守卫跳转到登录。配置本机测试管理员后，同源 API 实际验证文章 CRUD 及分类/标签带描述、排序、enabled 的创建/更新/删除，标签排序及公开禁用标签过滤由后端测试覆盖；新环境部署仍须通过一次性 bootstrap 初始化管理员。

## 2026-12-04 — 分类与标签管理

- 变更：新增后台“分类与标签”页面及导航入口，支持分类/标签查询、新建、编辑和删除；分类表单覆盖名称、slug、描述、排序和启用状态。删除前提示可能存在文章关联，服务端 409 冲突会显示 API 提供的原因并提示先解除关联。
- 契约：使用 `/api/admin/categories` 与 `/api/admin/tags` CRUD 接口；标签现支持名称、slug、描述、排序和启用状态。标签条目清楚显示“已启用/已停用”，保存失败可重试；列表读取失败可重新请求。
- 测试：`npm run type-check`、`npm run build`、`npm run test:unit` 通过（4 个测试文件、21 项测试）。API 单测覆盖分类与标签字段 POST/PUT、DELETE、CSRF header、enabled=false 和分类关联删除 409 错误解析。Playwright mock 验证列表显示、分类/标签保存、删除确认及关联冲突提示、读取失败重试、标签保存失败重试；390px 视口 `scrollWidth=390`，正常流程 console 0 error/0 warning。
- 实际路由：Compose/Nginx 使用最新 dist 打开 `/admin/taxonomy`，未登录时转至 `/admin/login?redirect=/admin/taxonomy`；守卫请求 401 是预期行为。
- 接口契约：`6ce2d3a docs(api): 补充标签管理字段契约`；前后端 `docs/api/openapi.yaml` SHA256 一致：`688005844E275FA7C9C8BD570CE6B853708799E2F15CB36D014F06F796369E03`。
- 提交：`8bd82f6661cac25225b612318484dbfedec9aa1f feat(后台): 管理文章分类与标签`。

## 2026-12-04 — 按原前端还原页面基线

- 变更：公开首页、文章列表/详情、关于、联系与 404 页直接复用原项目 `src/views/migrated/` 页面结构、原 CSS、原交互脚本和首页入场动画；保留原漫画导航、首页立绘、留言信笺、影像墙、字体与装饰资源。更新路由以兼容原页面 `.html` 链接。
- 后台：保留现有 CMS API 页面和所有写入能力，将后台侧栏/顶部栏与登录页恢复为原管理端网点背景、白色分角框、图标导航、表单和版式结构。
- 联调：为旧版前台脚本补同源会话 CSRF 与新 API envelope/字段适配；精选文章、文章列表/详情、评论、联系消息、留言、分类和页脚最新文章读取后台数据。无文章时显示原版页面风格的空态。
- 素材：按源引用清单复制页面实际使用素材；删除无引用旧素材、静态文章/评论/页脚占位图和未使用的 `editorial.js`、旧 Marked 包。旧工程保持只读；授权来源待项目负责人复核。
- 验证：`npm run type-check`、`npm run build`、`npm run test:unit` 通过；4 个测试文件、21 项测试通过。Playwright 检查首页、文章、关于、联系和后台登录/路由，图片资源无失败；空库首页精选和页脚展示空态。真实同源创建临时发布文章验证旧页面路由后清理成功。
- 提交：`f57f826` `fix(前端): 恢复原版页面与素材基线`。

## 2026-12-05 — 社交跳转、独立图片墙、Markdown 写作和入场动画

- 社交链接：后台站点设置预置 QQ、微信、哔哩哔哩、X、GitHub、Facebook 六个平台，可分别设名称、链接、顺序与启用状态；首页及关于页图标使用同一配置，空链接保持不可点击。后端接受 Facebook 平台；前后 OpenAPI SHA-256 一致。
- 首页图片墙：新增 `/admin/gallery` 独立管理页，能从媒体库选择或上传、编辑图注、调整顺序、启用/停用；首页动画从公开站点配置取图和文案。未配置 gallery 字段或请求失败时保留原图墙；保存空列表则显示空态。管理端设置响应加入画廊与角色的媒体 URL。
- Markdown 编辑器：增加编辑/双栏/预览、格式工具、撤销重做、快捷键、自动换行和全屏。图片可拖入/粘贴或选择文件，默认最长边 1800px 压缩为 WebP；可勾选原图，GIF 保留动画。文件上传后生成 Markdown 媒体 URL 并显示预览；封面独立上传和预览仍保留。
- 图片权限：原始临时文件按 OS 默认权限创建会是 600，Nginx 无法读取。上传时在 POSIX 文件系统设为 `rw-r--r--`，并加入 H2 回归断言；Docker Compose 上传文件通过 `/media/` 实测 200。
- 动画优化：旧实现有 36 个全屏 SVG 碎片，每块重复引用整套钟面和齿轮。改为单个 SVG 预览、一次栅格化、裁剪成小画布，再只为碎片运行动画。Playwright 5.8 秒帧采样：旧实现 92 帧、55 帧超过 33ms、p95 约 118ms；新实现约 881 帧、9 帧超过 33ms、p95 约 6ms。
- 验证：前端 `type-check/build/test:unit` 通过（6 个测试文件、25 项测试）；Playwright 实测社交链接写入并在首页跳转、图片墙图注/排序/停用渲染、拖图压缩及原图上传、草稿保存和封面预览；390px 下编辑器/图片墙/设置页无横向溢出。后端 `mvn clean verify` 9/9 通过。
- 最终冒烟：实际部署的编辑器输入标题后立即渲染预览，文字为 `rgb(39,37,44)`，背景为 `rgb(250,249,247)`；图片墙入口及媒体库空态正常，浏览器无错误。站点设置保存后同步管理端查询缓存，避免短时间内返回设置页面时读到旧值。首页、公开配置、管理端路由和 Swagger 均返回 200。
- 功能提交：社交链接 `a1f6f7e6dcc3df22fddb79d2dbc245d3f51771ad`；独立图片墙 `1f1c026e56e0970676ebcbfd56e8fe3f380f7c17`；Markdown 编辑器 `2985fe69f402114b74b3cf4af9c19a804f3e47cb`；动画优化 `5e2f35d79b29e51757985fd7c14b0c2ba2efcfe8`。
- 后端对应提交：图片权限 `049bd91267d9b79381c10cdd3eb1231483876c8c`；站点配置 `466a80449d03b389b86497246e4b2fbfcc3a0669`。两端 OpenAPI SHA-256：`BF130546E5512E4591A179BC8AF8E44C5AEB9150CFFDDE4C1F9A78815AFA285D`。

## 2026-12-05 — 精选文章选择器、文章图片和评论术语

- 首页精选文章：移除手写 slug 输入，改用选择弹窗；支持标题/摘要搜索、发布状态和分类过滤、最近更新/标题排序、分页和跨页勾选。只可选公开已发布文章，最多六篇；所选顺序可上移/下移。首页按配置 slug 顺序读取文章详情并渲染。
- 首页人物：固定立绘和动作切换不属于站点可编辑内容，移除后台“首页角色”面板和契约配置。后端读取/保存时丢弃历史配置，避免旧设置残留。
- 文章正文：详情页改用与编辑器相同的 Marked + DOMPurify 渲染器，正文 Markdown 图片会变成真实图片并保留安全过滤；文章详情使用黑底白字。文章区称“评论”，网站联系页与首页访客板仍称“留言”。
- 文章卡片：列表卡片展示封面，隐藏无意义作者名与头像；缺封面的旧文章显示统一占位图，新文章发布前需设置封面。
- 验证：前端 type-check/build/test:unit 通过（26 项）；Playwright 验证精选弹窗搜索及勾选、详情图片加载、黑底白字、评论标签和文章卡片封面/无作者。后端 mvn clean verify 9 项通过；真实 /api/site 只返回有效精选 slug，媒体图片正常经 Nginx 提供。
- 前端提交：`d2b5768cf050a7d7b1522fb482a555b130906245` `feat(文章): 优化精选文章、图片展示和详情评论`。后端对应提交：`b54f4c4d4c1f39da2076a17110cc9cc7fa595998`。OpenAPI SHA-256：`A2E9197AAF88635DDCD1F77DEDCEE9F4BC528522BC19C44756DFA4D32F0487B0`。

## 2026-12-05 — 后台操作反馈、会话保持与侧栏配置同步

- 后台交互：增加统一确认弹窗和成功/错误提示条；用于文章发布、分类/标签及媒体/图片墙/站点链接移除、管理员退出，以及评论拒绝/垃圾标记和消息垃圾标记。取消确认不会执行写操作。文章列表保存、发布、媒体上传与删除、分类标签和站点设置操作会明确反馈结果。
- 管理员会话：后台页通过共享查询缓存复用管理员身份，5 分钟内页面切换不重复验证；已登录访问 `/admin/login` 会直接回到后台。前台“管理员登录”入口统一指向 `/admin`，无需先打开登录表单；退出后台会清除管理员查询缓存并回前台。
- 前台侧栏：六个公开页面共用站点设置中的作者名、地区、邮箱与六个社交平台链接，不再保留旧 Facebook/LinkedIn/Dribbble 占位图标。
- 验证：前端 type-check/build 通过；7 个测试文件、28 项测试通过。Playwright 验证已登录访问后台无需登录表单、删除确认弹窗可取消且不发请求、侧栏的名称/地区/邮箱/社交链接随站点配置变化。后端 `mvn clean verify` 9 项测试通过；会话 Cookie 设为 HttpOnly、SameSite=Lax，Redis/Servlet 会话有效期 14 天。
- 提交：SHA 待补记。
