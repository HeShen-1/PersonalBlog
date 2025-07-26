# 全局主题和背景管理系统

## 概述

现在所有页面都支持完整的主题切换和背景设置功能，提供统一的用户体验。

## 🎨 功能特性

### 1. 全局主题切换
- **深色模式**: 全黑背景，适合夜间使用，减少眼部疲劳
- **浅色模式**: 背景图片模式，适合日间使用
- **自动保存**: 用户偏好自动保存到本地存储

### 2. 全局背景管理
- **背景图片**: 8张精美背景图片可选
- **模糊效果**: 4级模糊程度调节
- **智能切换**: 
  - 浅色模式：显示背景图片
  - 深色模式：全黑背景
- **本地保存**: 背景设置自动保存

### 3. 响应式适配
- **移动端优化**: 所有功能在手机端完美适配
- **平板适配**: 中等屏幕尺寸优化
- **桌面端**: 大屏幕完整功能体验

## 🏗️ 架构设计

### 组件层级结构

```
RootLayout
├── ThemeProvider (主题管理)
├── BackgroundProvider (背景管理) 
└── LayoutWrapper (导航栏和AI聊天)
    └── PageWrapper (页面背景渲染)
        └── Page Content (页面内容)
```

### 关键组件说明

#### 1. `ThemeProvider`
- 管理全局主题状态 (light/dark)
- 主题切换和本地存储
- 防止 SSR 不匹配

#### 2. `BackgroundProvider`
- 管理背景图片状态
- 背景模糊程度控制
- 背景选择器显示状态

#### 3. `PageWrapper`
- 统一的页面背景渲染
- 根据主题自动调整显示:
  - 深色模式：全黑背景
  - 浅色模式：背景图片
- 背景选择器集成

#### 4. `LayoutWrapper`
- 全局导航栏
- AI聊天功能
- 背景切换按钮控制

## 🔧 使用方法

### 在新页面中使用

```tsx
import PageWrapper from '../components/PageWrapper'

export default function NewPage() {
    return (
        <PageWrapper>
            <div className="navbar-safe-area bg-black/20 backdrop-blur-sm">
                {/* 页面内容 */}
            </div>
        </PageWrapper>
    )
}
```

### PageWrapper 参数

- `isHomePage`: 是否为首页 (默认: false)
- `backgroundClassName`: 自定义背景样式类名
- `children`: 页面内容

### 使用主题和背景 Hook

```tsx
import { useTheme } from '../components/ThemeProvider'
import { useBackground } from '../components/BackgroundProvider'

function MyComponent() {
    const { theme, toggleTheme } = useTheme()
    const { currentBg, setCurrentBg, backgroundBlur } = useBackground()
    
    // 使用主题和背景状态...
}
```

## 📱 页面适配情况

### ✅ 已完全适配页面

1. **首页 (/)**: 完整背景图片支持
2. **博客页面 (/blog)**: 智能背景切换
3. **关于页面 (/about)**: 智能背景切换  
4. **项目页面 (/projects)**: 智能背景切换
5. **实验室页面 (/lab)**: 智能背景切换

### 🎛️ 控制按钮位置

- **主题切换**: 导航栏右侧太阳/月亮图标
- **背景切换**: 导航栏右侧图片图标 (仅浅色模式显示)
- **AI聊天**: 导航栏右侧机器人图标

### 🌈 主题行为

#### 浅色模式
- ✅ 显示背景图片
- ✅ 显示背景切换按钮
- ✅ 背景选择器可用
- ✅ 内容区域有半透明背景便于阅读

#### 深色模式  
- ✅ 全黑背景
- ✅ 隐藏背景切换按钮
- ✅ 内容清晰可读
- ✅ 护眼效果

## 🎨 背景图片列表

1. **黄昏** - `dusk.jpg`
2. **夜景** - `night.png`  
3. **极光1** - `aurora.png`
4. **余晖** - `afterglow.png`
5. **海景** - `sea_compressed.png`
6. **极光2** - `lights.png`
7. **雪原** - `Aoyama Hara not old.png` (默认)
8. **重庆曾家岩** - `ZengJiaYan.png`

## 🔧 自定义配置

### 添加新背景图片

1. 将图片放到 `public/image/bg/` 目录
2. 在 `app/data/constants.ts` 中添加配置:

```typescript
export const getBackgroundImages = (basePath: string): BackgroundImage[] => [
    // 现有配置...
    { name: `${basePath}/image/bg/new-bg.jpg`, label: '新背景' }
]
```

### 添加新模糊等级

在 `app/data/constants.ts` 中修改 `BLUR_LEVELS`:

```typescript
export const BLUR_LEVELS: BlurLevel[] = [
    // 现有配置...
    { level: 4, label: '超强', blur: 'backdrop-blur-xl' }
]
```

### 页面样式建议

为确保内容在背景图片上清晰可读，建议使用：

```css
/* 内容区域 */
.content-area {
    background: rgba(0, 0, 0, 0.2);
    backdrop-filter: blur(8px);
}

/* 标题区域 */
.header-area {
    background: linear-gradient(135deg, rgba(17, 24, 39, 0.9), rgba(55, 65, 81, 0.5));
    backdrop-filter: blur(8px);
}
```

## 💾 本地存储

系统自动保存以下用户偏好:

- `theme`: 主题模式 ('light' | 'dark')
- `background-image`: 当前背景图片路径  
- `background-blur`: 背景模糊等级 (0-3)

## 🚀 性能优化

- **懒加载**: 背景图片按需加载
- **防抖**: 状态变更防抖处理
- **缓存**: 本地存储减少重复设置
- **SSR兼容**: 防止服务端渲染不匹配
- **智能显示**: 根据主题自动调整背景

## 🐛 故障排除

### 背景图片不显示
1. 检查是否在浅色模式下
2. 确认图片路径是否正确
3. 检查网络连接

### 主题切换无效
1. 确认 `ThemeProvider` 正确包装
2. 检查本地存储权限
3. 清除浏览器缓存重试

### 深色模式背景不是全黑
1. 确认 PageWrapper 正确使用
2. 检查是否有其他背景样式覆盖
3. 查看开发者工具确认样式

### 移动端显示异常
1. 检查响应式样式类名
2. 确认 `navbar-safe-area` 类使用
3. 测试不同屏幕尺寸

## ✨ 最新修复 (v2.0)

### 🔥 修复内容
- ✅ 深色模式：正确显示全黑背景
- ✅ 浅色模式：正确显示背景图片
- ✅ 所有页面：统一的背景切换功能
- ✅ 内容可读性：添加半透明背景和模糊效果
- ✅ 组件层级：修复 Provider 错误

### 🎯 功能特点
- 🌓 **智能主题切换**: 自动适配背景显示
- 🖼️ **全页面背景**: 所有页面都支持背景设置
- 📱 **完美适配**: 移动端、平板、桌面端
- 💾 **持久保存**: 用户设置自动保存
- 🎨 **视觉优化**: 确保内容在任何背景下清晰可读

现在您的网站拥有完整的全局主题和背景管理系统！🎉 