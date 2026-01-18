# ✅ Cloudflare Pages 部署检查清单

## 🎯 部署前检查

### 必需文件 ✅

- [x] `wrangler.toml` - Cloudflare Pages 配置
- [x] `.node-version` - Node.js 版本 (22.16.0)
- [x] `next.config.js` - 已更新支持 CF_PAGES
- [x] `package.json` - 包含 build:cloudflare 脚本
- [x] `public/_routes.json` - 路由配置
- [x] `public/_redirects` - 重定向规则

### 依赖包 ✅

- [x] `cross-env` - 已安装
- [x] `next` - 14.0.4
- [x] 所有依赖已安装 (npm install)

### 构建测试 ✅

- [x] `npm run build:cloudflare` - 构建成功
- [x] `out/` 目录已生成
- [x] 42 个静态页面已生成
- [x] 所有资源文件已复制

---

## 🚀 部署方式选择

### 方式 A：Cloudflare Dashboard（推荐新手）

**步骤**：
1. [ ] 访问 https://dash.cloudflare.com/
2. [ ] 点击 Workers & Pages → Create application
3. [ ] 选择 Pages → Connect to Git
4. [ ] 连接你的 Git 仓库
5. [ ] 配置构建设置：
   ```
   Build command: npm run build:cloudflare
   Build output directory: out
   ```
6. [ ] 添加环境变量：
   ```
   CF_PAGES = 1
   NODE_VERSION = 22.16.0
   ```
7. [ ] 点击 Save and Deploy
8. [ ] 等待构建完成（约 2-3 分钟）

**优点**：
- ✅ 可视化界面，易于操作
- ✅ 自动 Git 集成
- ✅ 每次 push 自动部署
- ✅ 预览部署（PR 自动创建预览环境）

---

### 方式 B：Wrangler CLI（推荐开发者）

**步骤**：
1. [ ] 安装 Wrangler（如果未安装）
   ```bash
   npm install -g wrangler
   ```

2. [ ] 登录 Cloudflare
   ```bash
   wrangler login
   ```

3. [ ] 部署项目
   ```bash
   npm run deploy:cloudflare
   ```

**优点**：
- ✅ 命令行操作，快速高效
- ✅ 适合 CI/CD 集成
- ✅ 本地完全控制

---

## 📋 部署后验证

### 基本功能检查

- [ ] 首页正常加载
- [ ] 导航菜单工作正常
- [ ] 博客列表页面显示正确
- [ ] 单篇博客文章可以打开
- [ ] 图片资源加载正常
- [ ] CSS 样式正确应用
- [ ] JavaScript 功能正常

### 路由检查

- [ ] `/` - 首页
- [ ] `/about` - 关于页面
- [ ] `/blog` - 博客列表
- [ ] `/blog/[slug]` - 博客文章
- [ ] `/projects` - 项目页面
- [ ] `/lab` - 实验室页面
- [ ] 404 页面正常显示

### 性能检查

- [ ] 首次加载时间 < 3 秒
- [ ] 页面切换流畅
- [ ] 图片加载正常
- [ ] 无控制台错误

---

## 🔧 常见问题排查

### 问题 1：构建失败

**检查项**：
- [ ] Node.js 版本是否为 22.16.0
- [ ] `CF_PAGES=1` 环境变量是否设置
- [ ] 所有依赖是否已安装
- [ ] 查看构建日志中的具体错误

**解决方案**：
```bash
# 清理缓存重新构建
rm -rf node_modules out .next
npm install
npm run build:cloudflare
```

---

### 问题 2：页面显示 404

**检查项**：
- [ ] `out/` 目录是否包含 index.html
- [ ] `_redirects` 文件是否存在
- [ ] 路由配置是否正确

**解决方案**：
- 确认 `public/_redirects` 文件存在
- 检查 Cloudflare Pages 部署日志

---

### 问题 3：资源加载失败

**检查项**：
- [ ] 资源路径是否正确（不应包含 `/PersonalBlog` 前缀）
- [ ] `basePath` 在 Cloudflare 配置中是否为空
- [ ] 浏览器控制台是否有错误

**解决方案**：
- 确认 `CF_PAGES=1` 环境变量已设置
- 检查 `next.config.js` 配置

---

### 问题 4：API 路由不工作

**说明**：
这是预期行为。静态导出模式不支持 Next.js API 路由。

**影响**：
- `/api/chat` 路由不可用

**解决方案**：
1. 使用 Cloudflare Workers 替代
2. 使用外部 API 服务
3. 如需完整 SSR，考虑迁移到 Vercel

---

## 🎉 部署成功标志

当你看到以下内容时，说明部署成功：

✅ Cloudflare Dashboard 显示 "Active"  
✅ 访问 `https://your-project.pages.dev` 可以看到网站  
✅ 所有页面正常加载  
✅ 图片和样式正确显示  
✅ 路由跳转正常工作  

---

## 📊 部署信息记录

部署完成后，记录以下信息：

```
项目名称: ___________________________
部署 URL: ___________________________
部署时间: ___________________________
Git 分支: ___________________________
构建时间: ___________________________
```

---

## 🌐 下一步

部署成功后，你可以：

1. **添加自定义域名**
   - 在 Cloudflare Pages 项目中配置
   - 添加 CNAME 记录

2. **设置环境变量**
   - 在 Dashboard 中添加生产环境变量
   - 配置 API 密钥等敏感信息

3. **配置分析**
   - 启用 Cloudflare Web Analytics
   - 查看访问统计

4. **优化性能**
   - 启用 Cloudflare 缓存
   - 配置 CDN 规则

---

## 📚 参考文档

- [快速开始指南](./DEPLOY_QUICK_START.md)
- [完整部署文档](./CLOUDFLARE_DEPLOY.md)
- [修复总结](./FIX_SUMMARY.md)
- [Cloudflare Pages 官方文档](https://developers.cloudflare.com/pages/)

---

**准备好了吗？开始部署吧！** 🚀

选择上面的方式 A 或方式 B，按照步骤操作即可。

