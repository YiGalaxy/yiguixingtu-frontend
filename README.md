# 亿轨星途前端

Vue 3 + TypeScript + Vite 前端，独立 Git 仓库。原前端位于 `D:\Project\yiguixingtu-vue`，只作为只读迁移参考。

## 开发

```bash
npm ci
npm run dev
```

开发服务器默认使用 `http://localhost:5174`，`/api` 与 `/media` 代理到 `http://localhost:8080`。后端 API 以 [OpenAPI 草案](docs/api/openapi.yaml) 为准；接口在前后端共同审阅后冻结。

## 校验

```bash
npm run type-check
npm run build
npm run test:unit
npx --yes @redocly/cli lint docs/api/openapi.yaml
```

## 素材规则

只按 `docs/assets/` 中审核通过的素材清单迁移硬性品牌/UI 文件。当前迁入并实际引用的清单见 [`migrated-hard-assets.csv`](docs/assets/migrated-hard-assets.csv)；清单中的来源/许可仍需负责人复核。后台可管理的文章图、图库和作者内容作为媒体记录处理，不作为无引用的静态资源整体复制。提交业务素材前运行完整性检查并确认引用。

## Git 约定

每个通过测试的独立功能使用中文 Conventional Commit，并在 `docs/dev-log.md` 记录提交和验证结果。禁止提交 `.env`、访客数据、`node_modules`、`dist` 和无引用素材。
