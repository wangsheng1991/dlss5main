# 免登录试用 + 可分享结果闭环（`/try` + `/s/:code`）

> 2026-12-17 更新：基于线上最新 `origin/main`（`42a8a3a`）重建干净分支 `feat/guest-try-share-20261217`（剔除旧本地 `main` 夹带的内部 deck 文件，补齐所有 12-12/13 线上修复），并加固前后端与 SEO 接入。

## 一、实现与加固清单

### 1. 页面与路由
- **`/try`**（可索引，静态预渲染至 `dist/try/index.html`，已入 `public/sitemap.xml` 与 `public/llms.txt`）：
  - 免登录单图试用入口：支持 JPEG / PNG / WebP（上限 10 MiB，复用 `MAX_UPLOAD_BYTES` 与 `pixelCheckNote`），提供 3 个预设方向（`cinematic` / `neon` / `concept`），保留原图宽高比（复用 `preserveOutput`，最长边上限 1536 px）。
  - 交互与安全：选图即时本地预览、轮询异常保护与超时上限（防死循环）、生成后页内直接展示结果图 + 「打开结果 / 打开分享页 / 复制分享链接 / 删除分享」按钮，并挂载统一的人物影像安全与真人授权警示（`SynthesisSafetyNotice`）。
  - 结构化数据：`WebPage` + `BreadcrumbList` + `FAQPage` JSON-LD，静态正文 542 词。
  - 非保护页内链入口：已从 `/gallery`、`/visual-enhancer`、`/guides`、`/studio-beta` 及页脚工具栏链入 `/try`（21 个保护名单页面静态 HTML 零改动）。
- **`/s/:code`**（**故意 `noindex, nofollow`**）：
  - `vercel.json` 同时配置 `/s/:code` → `/index.html` 重写与 `/s/(.*)` 响应头 `X-Robots-Tag: noindex, nofollow`；页面 `<SEO robots="noindex,nofollow" />`；不进 `sitemap.xml`，`scripts/prerender-seo.ts` 不预渲染（已验证 `dist/s` 不存在）。
  - 加载 `/api/studio/request?guest_route=meta&code=:code`（`Cache-Control: no-store`）读取真实预设与存活状态：已删除或无效链接展示干净的 404 引导页（不出现裂图）；有效链接按真实 `preset` 拼接「Try this style on one image」跳往 `/try?preset=...`，并向创建者提供「删除分享」按钮。

### 2. API 与存储（复用 `api/studio/request.ts`，不增加 Vercel serverless 函数数）
- `vercel.json` 保留对外友好路径重写（`/api/try/:route` 与 `/api/s/:code`），前端直连 `/api/studio/request?guest_route=...` 以满足现有 `tests/api-routes.test.ts` 函数解析校验，并将 `api/studio/request.ts` 的 `maxDuration` 设为 `60` 秒。
- 路由清单（`api/_try/handler.ts`）：
  - `POST /api/try/upload`（`guest_route=upload`）：校验文件名/类型/字节/像素后签发 `flux-klein` 上传票据。
  - `POST /api/try/jobs`（`guest_route=jobs`）：先事务限流 `reserve(fp)`，再创建 22 位不可枚举 Crockford Base32 分享码记录（初始 `public: false`），调用 `alphaNet.submit`（按 `preserveOutput` 保持比例），失败自动标记 `FAILED`。
  - `GET /api/try/jobs?code=...`：仅创建者 IP 指纹或同账号 `ownerUid` 可轮询；上游成功后校验 HTTP 200 与 `isImage` 魔数（拒绝 HTML 或非 WebP 的 RIFF），小于等于 `650 KiB`（`GUEST_MAX_INLINE_BYTES`）内联写入 Firestore，超阈值仅存元数据并在读取时按 `providerTaskId` 现签回源（防超 Firestore 1 MiB 单文档上限）。
  - `GET /api/try/meta?code=...`：公开只读元数据（`code` / `preset` / `createdAt`，`Cache-Control: no-store`），删除或不存在返回 404。
  - `GET /api/try/results?code=...`：创建者私有读取（`Cache-Control: private, max-age=3600` + `X-Content-Type-Options: nosniff`）。
  - `DELETE / POST /api/try/share`：仅创建者（同 IP 指纹或创建时的同登录账号 `ownerUid`）可删除，拒绝 `GET`（405）；删除后置 `deleted: true, public: false, result: null`，`/api/s/:code` 与 `/api/try/meta` 均返回 404。
  - `GET /api/s/:code`（`guest_route=public`）：公开读口，仅读取已标记 `public: true && !deleted && status === 'SUCCEEDED'` 且通过 `isImage` 魔数校验的图片，`Cache-Control: public, max-age=31536000, immutable`（注：若删除后 CDN 仍有缓存副本，需配合清缓存）。

### 3. 限流与环境变量（`server/guest-try-store.ts`）
- 单 IP 指纹（HMAC-SHA256，不存明文 IP）：每日最多 **3** 次提交（`GUEST_SUBMIT_LIMIT`）、**1** 次成功生成（`GUEST_SUCCESS_LIMIT`，成功后再次提交在调上游前即返回 429 `guest_success_limit`）。
- 全站每日硬上限：默认 **200** 次成功生成，可通过环境变量 `GUEST_TRY_GLOBAL_DAILY_LIMIT` 调整。
- 指纹密钥：优先读 `process.env.GUEST_HASH_SECRET`；未配置时依次回退至服务端已有环境变量，最终才回退默认常量。**上线前请在 Vercel 生产环境显式配置独立随机串 `GUEST_HASH_SECRET`**。

### 4. 第一方埋点（复用 `src/lib/analytics.ts`，未引入第三方 SDK）
- `guest_try_view`、`guest_try_upload`、`guest_try_start`、`guest_try_success`、`guest_share_created`、`guest_share_open`、`guest_share_cta_click`。

## 二、本地验证命令与 2026-12-17 实跑输出

本地离线验证（不调真实上游、不花钱）：

```bash
npm run lint
npm run test
npm run build
test ! -e dist/s
```

2026-12-17 真实执行结果：

- `npm run lint` (`tsc --noEmit`)：exit 0
- `npm run test`：**281/281 passed**（原 273 条 + 新增 8 条：22 位随机分享码、单日第二次成功 429、成功后二次提交/日提交上限/全局上限拦截、跨访客 403 与创建者登录态删除、删除后不可读且清空字节、大结果超 650 KiB 回退、HTML/非 WebP RIFF 拒绝、宽高比保持与 `vercel.json` 重写/noindex 校验）
- `npm run build`：`✓ built in 6.73s`，`ARTICLE-MARKDOWN: PASS — 38 pages`
- 本地产物审计（20/20 PASS）：`dist/try/index.html` 存在（542 词，含 `WebPage` + `BreadcrumbList` + `FAQPage`、`SynthesisSafetyNotice`、自指 canonical）、`dist/s` 不存在、`dist/sitemap.xml` 含 `/try` 且不含 `/s/`、`/visual-enhancer` / `/gallery` / `/guides` / `/studio-beta` 均已链向 `/try`。
- 依赖检查：`package.json` 0 改动；21 个保护名单页面 0 改动；未调用真实生成接口。

## 三、上线前人工确认事项
1. 在 Vercel 生产环境变量配置独立随机串 `GUEST_HASH_SECRET`（可选同时配置 `GUEST_TRY_GLOBAL_DAILY_LIMIT`，默认 `200`）。
2. 将干净分支 `feat/guest-try-share-20261217` 推至 `origin/main` 触发生产部署，部署后实测 `/try`、`check-flagship-pages.mjs --path /try --kind generic` 与 `/s/invalid-test`（确认 `X-Robots-Tag: noindex, nofollow`）。
3. 视需要清理 Cloudflare 缓存，并对 `https://www.dlss5nvidia.com/try` 执行 IndexNow 与 GSC 提交（`/s/*` 保持 `noindex`，**不要**提交给搜索引擎）。
