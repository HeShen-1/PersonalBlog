# River 个人博客

个人主页、技术博客与前端实验场，基于 Next.js 14（App Router 纯静态导出）+ TypeScript + Tailwind CSS 构建。

- **主站（Cloudflare Pages）**：[https://riverkits.com](https://riverkits.com)
- **镜像（GitHub Pages）**：[https://heshen-1.github.io/PersonalBlog/](https://heshen-1.github.io/PersonalBlog/)
- **RSS 订阅**：[https://riverkits.com/rss.xml](https://riverkits.com/rss.xml)

## 站点包含

- **首页**：个人名片、时间线、最近文章、GitHub 贡献热力图快照与精选项目
- **博客**：基于 Markdown Frontmatter 预渲染的文章与技术笔记、中文二元组站内全文检索、代码块一键复制、Mermaid 图表与 Giscus 评论区
- **项目 & 关于**：GitHub 仓库静态快照与个人简介
- **实验室**：网页游戏、视觉效果、算法演示与前端小工具

## 本地运行

需要 Node.js 22+（见 `.node-version`）。

```bash
npm install
npm run dev       # 本地开发（如遇样式缓存异常执行 npm run dev:clean）
npm run verify    # TypeScript 类型检查 + 文章 frontmatter 校验
npm run lint      # ESLint 检查
npm run build     # 生成静态产物到 out/（含 RSS 与全文搜索索引）
```

## 目录结构

```text
├── app/                # Next.js App Router 页面、组件、样式与工具
├── content/posts/      # Markdown 文章与笔记（唯一内容真相源）
├── public/             # 静态资源与构建期生成的封面 / RSS / 搜索索引
├── scripts/            # 内容校验、封面生成、RSS、搜索索引与数据快照脚本
├── notes/              # 部署与技术实测记录
└── .github/workflows/  # CI、GitHub Pages 部署与每周数据同步
```

## 维护说明

本仓库仅作为作者（[@HeShen-1](https://github.com/HeShen-1)）的个人博客源码公开展示与双端部署托管，**仅接受作者本人更新，不接收外部 Pull Request**。

如发现文章错漏或希望交流，欢迎直接在博客文章底部的评论区（[GitHub Discussions](https://github.com/HeShen-1/PersonalBlog/discussions)）留言。
