# 本地开发:样式突然全丢时怎么办

## 症状

`npm run dev` 打开的页面完全没有样式(裸 HTML),控制台里 CSS 404:

```
/_next/static/css/app/layout.css?v=...  404 (Not Found)
```

## 原因

dev server 的编译产物放在 `.next/`。如果在 `npm run dev` **还在跑**的时候
另外执行了 `npm run build`(或任何会动 `.next` 的命令),dev 的增量产物会被写坏,
它内存里的资源清单指向已经不存在或 hash 不对的文件 —— 于是 CSS 全部 404。

注意这**不影响生产构建**:`next build` 的产物在 `out/`(`distDir` 按 dev/prod 分开),
`out/_next/static/css/*.css` 一直是好的。坏掉的只有 dev 缓存。

## 修法

```bash
# 停掉 dev(Ctrl+C),然后:
npm run dev:clean
```

`dev:clean` = 删掉 `.next` 再启动,通常 10 秒内恢复正常。

## 规矩

**dev 跑着的时候不要执行 build。** 要出产物就先 Ctrl+C 停 dev,构建完再启。
两者共用一个工作区,Next 的 dev 缓存不是并发安全的。
