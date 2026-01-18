# Cloudflare Pages 部署指南

## 部署方式

### 方式一：通过 Cloudflare Pages Dashboard（推荐）

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. 进入 **Pages** 页面
3. 点击 **Create a project**
4. 连接你的 Git 仓库（GitHub/GitLab）
5. 配置构建设置：
   - **Framework preset**: Next.js
   - **Build command**: `npm run build:cloudflare`
   - **Build output directory**: `out`
   - **Root directory**: `/`（如果项目在根目录）
   - **Environment variables**: 
     - `CF_PAGES=1`
     - `NODE_VERSION=22.16.0`

6. 点击 **Save and Deploy**

### 方式二：使用 Wrangler CLI

```bash
# 安装 wrangler（如果还没安装）
npm install -g wrangler

# 登录 Cloudflare
wrangler login

# 构建项目
npm run build:cloudflare

# 部署到 Cloudflare Pages（注意：使用 pages deploy 而不是 deploy）
npx wrangler pages deploy out --project-name=personal-blog

# 或者使用快捷命令（包含构建和部署）
npm run deploy:cloudflare
```

### 方式三：在 Cloudflare Pages Dashboard 中配置自动部署

如果你已经通过 Dashboard 连接了 Git 仓库，需要修改部署命令：

1. 进入你的 Pages 项目设置
2. 找到 **Build & deployments** 设置
3. 修改 **Build command** 为：`npm run build:cloudflare`
4. 确认 **Build output directory** 为：`out`
5. **不要**在 Dashboard 中设置 Deploy command（这会导致错误）

## 环境变量配置

在 Cloudflare Pages 项目设置中添加以下环境变量：

- `CF_PAGES=1` - 标识 Cloudflare Pages 部署环境
- `NODE_VERSION=22.16.0` - 指定 Node.js 版本

## 自定义域名

1. 在 Cloudflare Pages 项目中，进入 **Custom domains**
2. 点击 **Set up a custom domain**
3. 输入你的域名并按照提示配置 DNS

## 注意事项

1. **API 路由限制**: Cloudflare Pages 的静态导出模式不支持 Next.js API 路由。如果需要 API 功能，请考虑：
   - 使用 Cloudflare Workers
   - 使用外部 API 服务
   - 迁移到 Vercel 或其他支持 SSR 的平台

2. **图片优化**: 已配置 `images.unoptimized = true`，因为静态导出不支持 Next.js 图片优化

3. **路径配置**: Cloudflare Pages 部署时不需要 `basePath`，所有路径都是根路径

## 故障排除

### 错误：Workers-specific command in a Pages project

**错误信息**：
```
✘ [ERROR] It looks like you've run a Workers-specific command in a Pages project.
For Pages, please run `wrangler pages deploy` instead.
```

**原因**：在 Cloudflare Pages Dashboard 的部署设置中配置了错误的 Deploy command

**解决方案**：
1. 进入 Cloudflare Pages 项目设置
2. 找到 **Build & deployments** → **Build configurations**
3. **删除或清空** Deploy command 字段（留空即可）
4. 只保留 Build command: `npm run build:cloudflare`
5. 确认 Build output directory: `out`
6. 重新部署

**注意**：Cloudflare Pages 不需要单独的 Deploy command，构建完成后会自动部署 `out` 目录的内容。

### 构建失败
- 检查 Node.js 版本是否正确（22.16.0）
- 确保 `CF_PAGES=1` 环境变量已设置
- 查看构建日志中的具体错误信息

### 页面 404
- 确认 `out` 目录已正确生成
- 检查路由配置是否正确
- 查看 Cloudflare Pages 的部署日志

### 资源加载失败
- 检查资源路径是否正确
- 确认 `public` 目录中的文件已正确复制到 `out` 目录

## GitHub Pages vs Cloudflare Pages

| 特性 | GitHub Pages | Cloudflare Pages |
|------|--------------|------------------|
| 部署命令 | `GITHUB_PAGES=1 npm run build` | `CF_PAGES=1 npm run build` |
| 输出目录 | `dist` | `out` |
| basePath | `/PersonalBlog` | `/` |
| 自定义域名 | 需要 CNAME 文件 | 在 Dashboard 配置 |
| CDN | GitHub CDN | Cloudflare CDN（更快） |
| 构建时间 | 较慢 | 较快 |

