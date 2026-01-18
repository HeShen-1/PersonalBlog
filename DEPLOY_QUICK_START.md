# 🚀 快速部署指南

## ✅ 问题已修复

原始错误：
```
✘ [ERROR] Missing entry-point to Worker script or to assets directory
```

**已解决！** 现在可以正常部署到 Cloudflare Pages 了。

---

## 📦 立即部署（3 种方式）

### 方式 1️⃣：Cloudflare Dashboard（最简单，推荐新手）

1. 访问 https://dash.cloudflare.com/
2. 点击 **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**
3. 选择你的仓库
4. 配置构建设置：
   ```
   Build command: npm run build:cloudflare
   Build output directory: out
   Environment variables: CF_PAGES=1
   ```
5. 点击 **Save and Deploy**

### 方式 2️⃣：Git Push 自动部署（最方便）

首次设置后，每次只需：
```bash
git add .
git commit -m "Update blog"
git push
```
Cloudflare 会自动构建和部署！

### 方式 3️⃣：本地命令行部署

```bash
# 1. 登录 Cloudflare
wrangler login

# 2. 一键部署
npm run deploy:cloudflare
```

---

## 🔧 已完成的修复

✅ 创建 `wrangler.toml` 配置文件  
✅ 更新 `next.config.js` 支持 Cloudflare  
✅ 添加 `.node-version` 指定 Node.js 版本  
✅ 安装 `cross-env` 跨平台支持  
✅ 创建路由配置 `_routes.json` 和 `_redirects`  
✅ 测试构建成功 ✨  

---

## 📝 重要文件说明

| 文件 | 作用 |
|------|------|
| `wrangler.toml` | Cloudflare Pages 配置 |
| `.node-version` | 指定 Node.js 22.16.0 |
| `next.config.js` | 根据环境自动切换配置 |
| `public/_routes.json` | Cloudflare 路由规则 |
| `public/_redirects` | SPA 路由支持 |

---

## 🎯 构建命令

```bash
# Cloudflare Pages 部署
npm run build:cloudflare

# GitHub Pages 部署（保留原有功能）
npm run build:github

# 本地开发
npm run dev
```

---

## ⚡ 环境变量

| 变量 | 用途 | 输出目录 |
|------|------|---------|
| `CF_PAGES=1` | Cloudflare Pages | `out/` |
| `GITHUB_PAGES=1` | GitHub Pages | `dist/` |

---

## 🌐 部署后

部署成功后，你会得到：
- 🔗 默认域名：`https://personal-blog.pages.dev`
- 🚀 全球 CDN 加速
- 🔒 自动 HTTPS
- 📊 访问分析
- 🔄 自动构建（Git push 触发）

---

## 📚 详细文档

- 完整指南：查看 `CLOUDFLARE_DEPLOY.md`
- Cloudflare 文档：https://developers.cloudflare.com/pages/

---

## 💡 提示

1. **首次部署**：建议使用 Dashboard 方式（方式 1）
2. **日常更新**：直接 git push 即可（方式 2）
3. **本地测试**：先运行 `npm run build:cloudflare` 确保构建成功
4. **回滚版本**：在 Cloudflare Dashboard 可一键回滚

---

## 🐛 遇到问题？

1. 检查 `.node-version` 文件是否存在
2. 确认环境变量 `CF_PAGES=1` 已设置
3. 查看 Cloudflare Pages 构建日志
4. 参考 `CLOUDFLARE_DEPLOY.md` 故障排除章节

---

**🎉 现在就可以开始部署了！**

