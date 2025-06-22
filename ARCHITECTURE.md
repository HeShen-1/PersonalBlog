# 项目架构文档

## 🏗️ 整体架构

本项目采用现代化的前端架构，基于 Next.js 14 和 TypeScript 构建，遵循组件化、模块化和安全优先的设计原则。

## 📁 项目结构

```
PersonalBlog/
├── app/                          # Next.js App Router
│   ├── api/                     # API 路由
│   │   └── chat/               # 聊天API
│   │       └── route.ts        # 安全的OpenAI代理
│   ├── components/             # React 组件
│   │   ├── home/              # 主页组件
│   │   │   ├── modals/        # 模态框组件
│   │   │   ├── ProfileCard.tsx
│   │   │   ├── SkillsSection.tsx
│   │   │   └── ...
│   │   ├── Navbar.tsx         # 导航栏
│   │   └── ThemeProvider.tsx  # 主题提供者
│   ├── config/                # 配置文件
│   │   └── constants.ts       # 统一常量管理
│   ├── hooks/                 # 自定义 Hooks
│   │   ├── useAIChat.ts      # AI聊天逻辑
│   │   ├── useProfile.ts     # 个人信息管理
│   │   └── ...
│   ├── types/                 # TypeScript 类型定义
│   │   ├── aiChat.ts         # AI聊天相关类型
│   │   ├── profile.ts        # 个人信息类型
│   │   └── ...
│   ├── utils/                 # 工具函数
│   │   ├── security.ts       # 安全工具类
│   │   ├── storage.ts        # 存储工具
│   │   ├── openai.ts         # OpenAI API工具
│   │   └── ...
│   ├── globals.css           # 全局样式
│   ├── layout.tsx            # 根布局
│   └── page.tsx              # 主页
├── public/                   # 静态资源
│   ├── image/               # 图片资源
│   │   ├── bg/             # 背景图片
│   │   ├── ico/            # 图标
│   │   └── svg/            # SVG图标
│   └── ...
├── .github/                 # GitHub 配置
│   └── workflows/          # CI/CD 工作流
├── docs/                   # 项目文档
├── env.example             # 环境变量示例
├── SECURITY.md            # 安全指南
├── ARCHITECTURE.md        # 架构文档
└── ...配置文件
```

## 🎯 设计原则

### 1. 安全优先 (Security First)
- **API密钥保护**：通过服务端代理保护敏感信息
- **输入验证**：严格验证所有用户输入
- **XSS防护**：防止跨站脚本攻击
- **限流机制**：防止API滥用

### 2. 组件化设计 (Component-Based)
- **可复用组件**：高内聚、低耦合的组件设计
- **Props接口**：明确的组件接口定义
- **状态管理**：合理的状态提升和共享
- **生命周期**：正确的副作用管理

### 3. 类型安全 (Type Safety)
- **严格TypeScript**：启用严格模式和额外检查
- **接口定义**：完整的类型定义
- **运行时验证**：关键数据的运行时类型检查
- **错误处理**：类型安全的错误处理

### 4. 性能优化 (Performance)
- **代码分割**：按需加载组件和资源
- **缓存策略**：合理的数据缓存
- **懒加载**：图片和组件的懒加载
- **构建优化**：生产环境的构建优化

## 🔧 核心模块

### 1. AI聊天系统 (`useAIChat`)

```typescript
// 核心功能
- 模型管理：添加、删除、切换AI模型
- 对话管理：消息发送、接收、历史记录
- 参数调节：温度、Token数量等模型参数
- 提示词管理：自定义系统提示词和模板
- 流式输出：实时显示AI回复
- 数据持久化：本地存储用户配置和历史

// 安全特性
- API密钥加密存储
- 输入内容验证和清理
- 错误处理和用户反馈
- 请求限流和防滥用
```

### 2. 安全工具类 (`utils/security.ts`)

```typescript
// 主要功能
- ClientSideEncryption：客户端数据加密
- InputValidator：输入验证和格式检查
- XSSProtection：XSS攻击防护
- RateLimiter：API请求限流
- SecureStorage：安全的本地存储
```

### 3. 配置管理 (`config/constants.ts`)

```typescript
// 统一管理
- API_CONFIG：API相关配置
- STORAGE_CONFIG：存储配置
- UI_CONFIG：界面配置
- SECURITY_CONFIG：安全配置
- ERROR_MESSAGES：错误消息
- SUCCESS_MESSAGES：成功消息
```

## 🔄 数据流

### 1. AI聊天数据流

```mermaid
graph TD
    A[用户输入] --> B[输入验证]
    B --> C[安全检查]
    C --> D[API代理路由]
    D --> E[OpenAI API]
    E --> F[流式响应]
    F --> G[实时显示]
    G --> H[历史存储]
```

### 2. 状态管理

```typescript
// 全局状态
- 主题模式 (ThemeProvider)
- AI聊天状态 (useAIChat)
- 用户配置 (localStorage)

// 组件状态
- 表单输入状态
- 模态框显示状态
- 加载和错误状态
```

## 🛠️ 技术栈

### 前端框架
- **Next.js 14**：React全栈框架，App Router
- **React 18**：用户界面库
- **TypeScript**：类型安全的JavaScript

### 样式和UI
- **Tailwind CSS**：原子化CSS框架
- **Framer Motion**：动画库
- **Lucide React**：图标库

### 状态管理
- **React Hooks**：内置状态管理
- **localStorage**：客户端数据持久化

### 开发工具
- **ESLint**：代码质量检查
- **TypeScript Compiler**：类型检查
- **Prettier**：代码格式化（推荐）

## 🔐 安全架构

### 1. 多层防护

```
用户输入 → 客户端验证 → 服务端验证 → API调用 → 响应处理
    ↓         ↓           ↓         ↓        ↓
  XSS防护   格式检查    权限验证   限流控制  错误过滤
```

### 2. 数据保护

```typescript
// 敏感数据处理流程
原始数据 → 输入验证 → 数据清理 → 加密存储 → 安全传输
```

### 3. API安全

```typescript
// API请求安全流程
客户端请求 → 限流检查 → 参数验证 → 代理转发 → 响应过滤
```

## 📈 性能优化策略

### 1. 构建优化
- **代码分割**：动态导入和路由级分割
- **Tree Shaking**：移除未使用的代码
- **压缩优化**：JavaScript和CSS压缩
- **静态生成**：预渲染静态页面

### 2. 运行时优化
- **React.memo**：防止不必要的重渲染
- **useMemo/useCallback**：缓存计算结果和函数
- **懒加载**：按需加载资源
- **虚拟化**：大列表的虚拟滚动

### 3. 网络优化
- **HTTP/2**：多路复用和服务器推送
- **CDN**：静态资源分发
- **缓存策略**：浏览器和服务器缓存
- **预加载**：关键资源的预加载

## 🚀 部署架构

### 1. 静态部署 (GitHub Pages)
```
源码 → GitHub Actions → 构建 → 静态文件 → GitHub Pages
```

### 2. 服务端部署 (推荐)
```
源码 → CI/CD → Docker → 容器化部署 → 负载均衡
```

## 🧪 测试策略

### 1. 单元测试
- **组件测试**：React Testing Library
- **工具函数测试**：Jest
- **Hook测试**：@testing-library/react-hooks

### 2. 集成测试
- **API测试**：端到端API测试
- **用户流程测试**：关键用户路径测试

### 3. 安全测试
- **输入验证测试**：恶意输入测试
- **XSS防护测试**：跨站脚本攻击测试
- **API安全测试**：API端点安全测试

## 📊 监控和日志

### 1. 错误监控
- **客户端错误**：React Error Boundary
- **API错误**：统一错误处理
- **性能监控**：Core Web Vitals

### 2. 日志系统
- **结构化日志**：JSON格式日志
- **日志级别**：DEBUG, INFO, WARN, ERROR
- **敏感信息过滤**：自动脱敏处理

## 🔮 未来规划

### 1. 功能扩展
- [ ] 多模态AI支持（图像、音频）
- [ ] 实时协作功能
- [ ] 插件系统
- [ ] 移动端应用

### 2. 技术升级
- [ ] React Server Components
- [ ] Edge Runtime优化
- [ ] WebAssembly集成
- [ ] PWA支持

### 3. 安全增强
- [ ] 端到端加密
- [ ] 零知识证明
- [ ] 生物识别认证
- [ ] 区块链集成

## 📚 相关文档

- [安全指南](./SECURITY.md)
- [部署文档](./DEPLOY.md)
- [API文档](./API.md)
- [贡献指南](./CONTRIBUTING.md) 