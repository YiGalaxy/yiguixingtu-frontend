# 前端素材审计结果

审计日期：2026-12-04（Asia/Shanghai）  
源项目：`D:\Project\yiguixingtu-vue`（只读）  
审计范围：当前 Vue 路由模板、挂载脚本、活动 CSS，以及首页/公开页面运行时资源。

## 结论

- 已生成 [`hard-assets.csv`](./hard-assets.csv)（74 行）和 [`content-media-seed.csv`](./content-media-seed.csv)（49 行）。清单保存 SHA-256、字节数、代码引用点、分类、目标和决定。
- 对 73 个活动源码/样式/脚本文件扫描到 103 个不同本地文件引用；77 个图片文件被活动代码引用。另有大量位于 `public/assets/img` 中的文件没有在活动视图、脚本或 CSS 中发现引用；未引用素材没有进入候选迁移清单。
- 目前的内容媒体表是候选记录而非批准上线内容。尤其 AI 立绘、漫画图库、文章封面、脚注缩略图、头像需要结合新站内容决定和素材许可确认后，才能创建媒体记录。
- 前后台在源项目中仍存在静态占位文章、相关内容图片和 footer 最新文章图。清单把这些标成不自动 seed；新站应从真实文章/媒体 API 生成文章列表、关联内容和页脚最新文章。

## 运行验证

在不修改源项目的前提下，使用 Vite 只读开发服务（`127.0.0.1:5187`）访问 `/`、`/blog`、`/blog/slow-city`、`/about`、`/contact`。Playwright 记录各页同源资源，展开页面所加载 CSS 的 `url(...)`，对累计发现的资源发送 HEAD 检查。抽查路由累计 116 个本地资源，无 404。根目录默认端口 `5173` 有其他既存 Vite 进程且首页返回 404，因此本次使用隔离临时端口验证；未停止或更改这些外部进程。后台各路由的视觉/交互验证尚未覆盖，动态未点击加载和完整 icon 字重渲染也需新前端验收复查。

## 缺失引用和注意事项

活动 CSS 的本地引用扫描发现：

1. `public/assets/css/fontawesome-all.min.css` 声明了五种 Font Awesome 字体的 `.svg` fallback，但当前 `public/assets/fonts/` 中均没有对应 SVG。浏览器使用的 WOFF2 可用，因此访问抽查没有失败；新前端建议只保留选用字重的合法 WOFF2 字体，并据最终图标清单移除无用字重，而不是补复制缺失的 fallback。
2. `public/assets/css/meanmenu.css` 指向 `public/assets/img/icon/close.png`，该文件不存在。公共页面实际加载的 overlay cursor 指向 `public/assets/img/bg/close.png` 并返回 200。新站不应迁移失效 meanmenu 规则和缺图引用。
3. 当前样式引用 Google Fonts 在线 CSS；此次 HEAD 检查仅覆盖本地源站资源，未核验外部字体可用性。新前端应根据最终字体许可与离线部署要求决定是否保留。

## 分类规则

- 硬素材包含品牌 wordmark/favicon、导航图标、实际主题纹理/背景、访客秘书状态插画、图标字体和所需字体授权文件。CSV 同时保留了旧活动 CSS/JS 的“参考/重写”行，但 `decision` 清楚标为不应整体复制旧模板代码。
- 可管理内容候选包含当前可见的首页角色立绘/动作、影像墙条目、关于页画像/当前在读封面，以及可复用文章和关联内容图。后端应存储这些内容的媒体 ID/元数据，前端通过配置/API 渲染。
- `footer/1..3.jpg`、`blog/avatar-1.jpg` 等属于演示 fallback，默认不作为 seed；页脚最新文章改为真实数据，评论头像优先用中性默认头像。
- `comic-assets-sheet.jpg`、`photo-assets-sheet.jpg`、`output/playwright/*`、`dist/`、`node_modules/`、未引用素材不进入新前端发布资产。

## 验收/风险

- 当前结果是迁移白名单草案，不会自动拷贝或删除源资产。授权/来源字段在清单统一为“source license/provenance requires review”；有品牌/第三方角色形象的文件需由项目负责人确认是否有权公开发布。
- 新站资源的 URL 和用途会与旧工程不同。前端完成资源迁入后须运行干净构建、逐路由网络检查，并给每个硬素材引用增加可重复检查；只有新仓库检查通过才能标记资产迁移完成。
- `verified` 列记录的是源代码引用静态验证，不替代新仓库运行时验收。
