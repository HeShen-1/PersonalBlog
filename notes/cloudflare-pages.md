# Cloudflare Pages 配置(必须与仓库一致)

线上站点:`https://river911.pages.dev`,项目名 `river911`,走 **Git 集成**构建 `main`。

## 后台必须是这样

Dashboard → Workers & Pages → river911 → Settings → Build & deployments:

| 字段 | 值 |
|---|---|
| Framework preset | **None** |
| Build command | **`npm run build`** |
| Build output directory | **`out`** |
| Root directory | 留空 |
| 环境变量 | 不需要(`SITE_URL` / `GITHUB_USERNAME` 已提交在 `.env.production`) |

`wrangler.toml` 里的 `pages_build_output_dir = "out"` 也要保持这个值。

## 曾经踩过的坑(2026-12-01)

构建命令被设成了 `npx @cloudflare/next-on-pages@1`。那是给 **Next.js SSR / Edge**
项目用的工具,要求页面声明 `export const runtime = 'edge'`、产物在
`.vercel/output/static`。本项目是**纯静态导出**(`next.config.js` 里 `output: 'export'`),
用不到它,而且它一启动就装自己的依赖并撞上 peer 冲突:

```
peerOptional @cloudflare/workers-types@"^4.20240208.0" from @cloudflare/next-on-pages
peerOptional @cloudflare/workers-types@"^5.20261129.1" from wrangler
→ npm error ERESOLVE
```

现象是构建日志里 `npm clean-install` 明明成功(703 包),紧接着
`Executing user command: npx @cloudflare/next-on-pages@1` 就 ERESOLVE 失败。
**这个冲突不是本项目依赖的问题**,换成 `npm run build` 即可。

## 为什么构建不依赖 npm lifecycle

RSS 和全文索引由 `next.config.js` 在配置加载阶段调用
`scripts/build-feeds.mjs` / `scripts/build-search-index.mjs` 生成,
所以后台命令写 `npm run build` 或 `next build` 都能产出完整站点。

## 本地怎么验证线上产物

```bash
npm run build          # 产出 out/
npx serve out -l 4000  # 跟线上同一份产物
```
