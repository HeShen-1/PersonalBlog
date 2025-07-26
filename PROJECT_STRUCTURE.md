# PersonalBlog 项目结构说明

## 📁 项目概述

这是一个基于 Next.js 14 (App Router) 构建的个人博客网站，采用 TypeScript + Tailwind CSS 技术栈，具有响应式设计、主题切换、背景设置、AI聊天等功能。

## 🏗️ 技术栈

- **框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **动画**: Framer Motion
- **图标**: Lucide React
- **部署**: Vercel

---

## 📂 app/ 目录结构

### 🎯 核心页面

#### `/` - 首页
- **`page.tsx`** - 首页主组件
  - 展示个人简介、技能、项目、时间线等
  - 集成时间日历组件
  - 支持背景图片切换和主题设置

#### `/blog` - 博客模块
- **`page.tsx`** - 博客主页面
  - 博客文章列表展示
  - 文章详情查看
  - 分类和标签筛选
- **`components/`** - 博客相关组件
  - **`BlogList.tsx`** - 博客文章列表组件
  - **`BlogDetail.tsx`** - 博客文章详情组件
  - **`BlogNavigation.tsx`** - 博客导航和筛选组件
  - **`BlogCard.tsx`** - 博客文章卡片组件
  - **`CommentSection.tsx`** - 评论区组件
  - **`Pagination.tsx`** - 分页组件

#### `/about` - 关于页面
- **`page.tsx`** - 个人介绍页面
  - 个人简介、兴趣爱好
  - 目标愿景、联系方式

#### `/projects` - 项目展示页面
- **`page.tsx`** - 项目作品集页面
  - 展示个人项目
  - 项目状态管理
  - 项目详情链接

#### `/lab` - 实验室页面
- **`page.tsx`** - 实验性功能展示
  - 网页游戏分区
  - 炫酷网页分区
  - 其他创意项目

---

### 🧩 组件系统

#### `/components` - 全局组件
- **`Navbar.tsx`** - 顶部导航栏
  - 响应式导航菜单
  - 主题切换按钮
  - 背景设置按钮
  - AI聊天入口
- **`ThemeProvider.tsx`** - 主题管理提供者
  - 深色/浅色模式切换
  - 主题状态持久化
- **`BackgroundProvider.tsx`** - 背景管理提供者
  - 背景图片管理
  - 模糊效果控制
  - 背景选择器状态
- **`LayoutWrapper.tsx`** - 布局包装组件
  - 全局导航栏集成
  - AI聊天功能集成
  - 背景切换控制
- **`PageWrapper.tsx`** - 页面包装组件
  - 统一背景渲染
  - 主题适配
  - 背景选择器集成
- **`ProjectStatusBadge.tsx`** - 项目状态标签组件
  - 项目状态可视化
  - 状态配置管理

#### `/components/home` - 首页专用组件
- **`ProfileCard.tsx`** - 个人资料卡片
- **`SkillsSection.tsx`** - 技能展示区域
- **`SkillsDisplay.tsx`** - 技能显示组件
- **`ProjectsSection.tsx`** - 项目展示区域
- **`SitesSection.tsx`** - 站点链接区域
- **`TimelineSection.tsx`** - 时间线展示
- **`TimeDisplay.tsx`** - 时间显示组件
- **`TimeCalendarWidget.tsx`** - 时间日历小部件
- **`MiniCalendar.tsx`** - 迷你日历组件
- **`GitHubContributions.tsx`** - GitHub 贡献图
- **`BackgroundSelector.tsx`** - 背景选择器

#### `/components/home/modals` - 模态框组件
- **`AIChat.tsx`** - AI聊天对话框
- **`AISettingsPanel.tsx`** - AI设置面板
- **`EmailCard.tsx`** - 邮箱卡片
- **`PraiseCode.tsx`** - 代码赞赏组件
- **`PromptSettingsModal.tsx`** - 提示词设置模态框
- **`PromptTemplateManager.tsx`** - 提示词模板管理器

---

### 📊 数据管理

#### `/data` - 数据配置
- **`constants.ts`** - 全局常量配置
  - 技能配置
  - 项目配置
  - 站点配置
  - 背景图片配置
  - 模糊等级配置
  - 项目状态配置
- **`blogData.ts`** - 博客数据
  - 模拟博客文章数据
  - 分类和标签管理
  - 数据处理函数

---

### 🔧 工具函数

#### `/utils` - 工具函数库
- **`github.ts`** - GitHub API 相关工具
  - 贡献数据获取
  - API 请求处理
- **`lunar.ts`** - 农历转换工具
  - 阳历转农历
  - 节气计算
- **`openai.ts`** - OpenAI API 集成
  - AI聊天接口
  - 流式响应处理
- **`storage.ts`** - 本地存储工具
  - localStorage 封装
  - 数据持久化
- **`timeline.ts`** - 时间线工具
  - 时间线数据处理
  - 日期格式化

---

### 🎣 自定义钩子

#### `/hooks` - React Hooks
- **`useAIChat.ts`** - AI聊天钩子
  - 聊天状态管理
  - 消息发送和接收
- **`useGitHubContributions.ts`** - GitHub贡献钩子
  - 贡献数据获取
  - 加载状态管理
- **`useProfile.ts`** - 个人资料钩子
  - 用户信息管理
- **`useTimeline.ts`** - 时间线钩子
  - 时间线数据管理

---

### 📝 类型定义

#### `/types` - TypeScript 类型
- **`aiChat.ts`** - AI聊天相关类型
  - 消息类型
  - 聊天配置类型
- **`blog.ts`** - 博客相关类型
  - 博客文章类型
  - 分类标签类型
- **`github.ts`** - GitHub 相关类型
  - 贡献数据类型
  - API 响应类型
- **`profile.ts`** - 个人资料类型
  - 技能配置类型
  - 项目配置类型
- **`lunar-javascript.d.ts`** - 农历库类型声明

---

### 🌐 API 路由

#### `/api` - API 接口
- **`chat/route.ts`** - AI聊天接口
  - OpenAI API 代理
  - 流式响应处理
  - 错误处理

---

### 🎨 样式文件

#### 根目录样式
- **`globals.css`** - 全局样式
  - 基础样式重置
  - 响应式工具类
  - 动画效果
  - 自定义组件样式
- **`layout.tsx`** - 根布局组件
  - HTML 结构
  - 元数据配置
  - 全局提供者包装

---

## 🔄 状态管理架构

### Context 提供者层级
```
RootLayout
├── ThemeProvider (主题管理)
├── BackgroundProvider (背景管理)
└── LayoutWrapper (导航栏和AI聊天)
    └── PageWrapper (页面背景渲染)
        └── Page Content (页面内容)
```

### 数据流向
1. **主题状态**: `ThemeProvider` → `useTheme` → 各组件
2. **背景状态**: `BackgroundProvider` → `useBackground` → 各组件
3. **AI聊天**: `LayoutWrapper` → 全局可用
4. **页面背景**: `PageWrapper` → 统一渲染

---

## 📱 响应式设计

### 断点策略
- **Mobile**: `< 768px` - 单列布局，简化导航
- **Tablet**: `768px - 1024px` - 双列布局，折叠侧边栏
- **Desktop**: `> 1024px` - 完整布局，全功能展示

### 适配组件
- 导航栏：移动端汉堡菜单
- 技能展示：响应式网格
- 项目卡片：自适应列数
- 博客列表：流式布局

---

## 🎯 功能特性

### ✨ 核心功能
- 🌓 **主题切换**: 深色/浅色模式
- 🖼️ **背景设置**: 8张背景图片，4级模糊
- 🤖 **AI聊天**: 集成 OpenAI API
- 📱 **响应式**: 完美适配各种设备
- 🗂️ **博客系统**: 文章管理、分类筛选
- 📊 **项目展示**: 状态管理、详情链接
- 📅 **时间日历**: 农历显示、GitHub贡献图

### 🔧 开发功能
- 📦 **组件化**: 高度模块化的组件系统
- 🎨 **主题系统**: 统一的设计语言
- 🔄 **状态管理**: Context API + Hooks
- 💾 **数据持久化**: localStorage 自动保存
- 🚀 **性能优化**: 懒加载、代码分割

---

## 🛠️ 开发指南

### 添加新页面
1. 在 `app/` 下创建新文件夹
2. 添加 `page.tsx` 文件
3. 使用 `PageWrapper` 包装内容
4. 在 `Navbar.tsx` 中添加导航链接

### 添加新组件
1. 在相应的 `components/` 目录下创建
2. 遵循命名规范（PascalCase）
3. 添加 TypeScript 类型定义
4. 导出供其他组件使用

### 修改主题
1. 编辑 `ThemeProvider.tsx` 添加新主题
2. 在 `globals.css` 中添加对应样式
3. 更新相关组件的主题适配

### 添加背景图片
1. 将图片放入 `public/image/bg/`
2. 在 `data/constants.ts` 中添加配置
3. 背景选择器会自动识别

---

## 📋 待办事项

### 🔄 功能增强
- [ ] 博客文章编辑器
- [ ] 评论系统实现
- [ ] 搜索功能优化
- [ ] 标签云组件
- [ ] RSS 订阅支持

### 🎨 视觉优化
- [ ] 更多主题选项
- [ ] 动画效果增强
- [ ] 加载状态优化
- [ ] 错误页面设计

### 🚀 性能优化
- [ ] 图片懒加载
- [ ] 代码分割优化
- [ ] SEO 优化
- [ ] PWA 支持

---

## 📞 联系信息

- **开发者**: River
- **邮箱**: river-911@qq.com
- **GitHub**: https://github.com/HeShen-1
- **网站**: https://river.top

---

*最后更新: 2025年7月* 