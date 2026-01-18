# 🚀 Cloudflare Pages 部署完整指南

## ✅ 已完成的修复

1. ✅ 创建了 `wrangler.toml` 配置文件
2. ✅ 更新了 `next.config.js` 以支持 Cloudflare Pages
3. ✅ 添加了 `.node-version` 文件指定 Node.js 版本
4. ✅ 安装了 `cross-env` 支持跨平台环境变量
5. ✅ 创建了路由配置文件 `_routes.json` 和 `_redirects`
6. ✅ 更新了 npm 脚本命令

## 📋 部署步骤

### 方式一：通过 Cloudflare Dashboard（推荐 ⭐）

这是最简单的方式，适合首次部署：

1. **登录 Cloudflare**
   - 访问 https://dash.cloudflare.com/
   - 登录你的账号

2. **创建 Pages 项目**
   - 点击左侧菜单的 **Workers & Pages**
   - 点击 **Create application**
   - 选择 **Pages** 标签
   - 点击 **Connect to Git**

3. **连接 Git 仓库**
   - 选择你的 Git 提供商（GitHub/GitLab）
   - 授权 Cloudflare 访问你的仓库
   - 选择 `PersonalBlog` 仓库

4. **配置构建设置**
   ```
   Project name: personal-blog（或你喜欢的名字）
   Production branch: main（或 master）
   Framework preset: Next.js (Static HTML Export)
   Build command: npm run build:cloudflare
   Build output directory: out
   Root directory: /
   ```

5. **添加环境变量**
   点击 **Environment variables (advanced)**，添加：
   ```
   CF_PAGES = 1
   NODE_VERSION = 22.16.0
   ```

6. **开始部署**
   - 点击 **Save and Deploy**
   - 等待构建完成（通常 2-5 分钟）
   - 部署成功后会显示你的网站 URL

### 方式二：使用 Wrangler CLI（本地部署）

适合需要本地测试或手动部署的场景：

1. **安装 Wrangler**
   ```bash
   npm install -g wrangler
   ```

2. **登录 Cloudflare**
   ```bash
   wrangler login
   ```
   这会打开浏览器进行授权

3. **构建项目**
   ```bash
   npm run build:cloudflare
   ```

4. **部署到 Cloudflare Pages**
   ```bash
   npx wrangler pages deploy out --project-name=personal-blog
   ```

5. **后续更新部署**
   ```bash
   npm run deploy:cloudflare
   ```

## 🔧 配置说明

### 环境变量

项目现在支持两种部署方式：

| 环境变量 | 用途 | 输出目录 | basePath |
|---------|------|---------|----------|
| `CF_PAGES=1` | Cloudflare Pages 部署 | `out` | `/` |
| `GITHUB_PAGES=1` | GitHub Pages 部署 | `dist` | `/PersonalBlog` |

### NPM 脚本

```json
{
  "dev": "next dev",                          // 本地开发
  "build": "next build",                      // 标准构建
  "build:github": "GITHUB_PAGES=1 next build", // GitHub Pages 构建
  "build:cloudflare": "cross-env CF_PAGES=1 next build", // Cloudflare Pages 构建
  "deploy:cloudflare": "npm run build:cloudflare && npx wrangler pages deploy out" // 完整部署流程
}
```

### 文件说明

- **`wrangler.toml`**: Cloudflare Pages 配置文件
- **`.node-version`**: 指定 Node.js 版本（22.16.0）
- **`public/_routes.json`**: Cloudflare Pages 路由配置
- **`public/_redirects`**: 重定向规则（SPA 路由支持）

## 🎯 关键修复点

### 1. 原始错误
```
✘ [ERROR] Missing entry-point to Worker script or to assets directory
```

**原因**: 缺少 `wrangler.toml` 配置文件，wrangler 不知道要部署什么。

### 2. 解决方案
创建了 `wrangler.toml` 并指定：
```toml
pages_build_output_dir = "out"
```

### 3. Next.js 配置优化
更新了 `next.config.js`，根据环境变量自动选择配置：
- Cloudflare Pages: 输出到 `out` 目录，无 basePath
- GitHub Pages: 输出到 `dist` 目录，带 `/PersonalBlog` basePath
- 本地开发: 无特殊配置

## 🌐 自定义域名

部署成功后，你可以添加自定义域名：

1. 在 Cloudflare Pages 项目中，进入 **Custom domains**
2. 点击 **Set up a custom domain**
3. 输入你的域名（例如：`blog.example.com`）
4. 按照提示配置 DNS 记录：
   - 如果域名在 Cloudflare: 自动配置
   - 如果域名在其他服务商: 添加 CNAME 记录指向 `<project-name>.pages.dev`

## ⚠️ 注意事项

### API 路由限制
由于使用静态导出（`output: 'export'`），Next.js API 路由（`/api/*`）将不可用。

**解决方案**：
1. 使用 Cloudflare Workers 替代 API 路由
2. 使用外部 API 服务
3. 如需完整 SSR 支持，考虑使用 Vercel 或 Netlify

### 图片优化
已配置 `images.unoptimized = true`，因为静态导出不支持 Next.js 图片优化。

### 构建时间
- 首次构建: 约 2-5 分钟
- 后续构建: 约 1-3 分钟（有缓存）

## 🐛 故障排除

### 问题 1: 构建失败 - Node.js 版本不匹配
**解决方案**: 确保 `.node-version` 文件存在且内容为 `22.16.0`

### 问题 2: 页面显示 404
**解决方案**: 
- 检查 `out` 目录是否正确生成
- 确认 `public/_redirects` 文件存在
- 查看 Cloudflare Pages 部署日志

### 问题 3: 资源加载失败
**解决方案**:
- 确认 `basePath` 在 Cloudflare 部署时为空
- 检查 `CF_PAGES=1` 环境变量是否设置

### 问题 4: 环境变量不生效
**解决方案**:
- Windows 用户使用 `cross-env CF_PAGES=1 npm run build`
- 或在 Cloudflare Dashboard 中设置环境变量

## 📊 性能对比

| 指标 | GitHub Pages | Cloudflare Pages |
|-----|--------------|------------------|
| 全球 CDN | ✅ | ✅ (更快) |
| 构建速度 | 中等 | 快 |
| 部署速度 | 慢 | 快 |
| 自定义域名 | 支持 | 支持 |
| HTTPS | 自动 | 自动 |
| 分析工具 | 基础 | 高级 |
| 并发限制 | 有限制 | 更高 |

## 🎉 部署成功后

部署成功后，你会得到一个类似这样的 URL：
```
https://personal-blog.pages.dev
```

或者如果配置了自定义域名：
```
https://yourdomain.com
```

## 📚 相关资源

- [Cloudflare Pages 文档](https://developers.cloudflare.com/pages/)
- [Next.js 静态导出文档](https://nextjs.org/docs/app/building-your-application/deploying/static-exports)
- [Wrangler CLI 文档](https://developers.cloudflare.com/workers/wrangler/)

## 💡 提示

1. **首次部署建议使用 Dashboard 方式**，更直观易懂
2. **后续更新可以直接 git push**，Cloudflare 会自动构建部署
3. **预览部署**: 每个 PR 都会自动创建预览环境
4. **回滚**: 可以在 Dashboard 中一键回滚到之前的版本

---

如有问题，请查看 Cloudflare Pages 的构建日志获取详细错误信息。

