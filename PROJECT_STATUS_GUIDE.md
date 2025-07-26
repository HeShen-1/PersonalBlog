# 项目状态管理指南

## 概述

项目状态系统用于统一管理和显示所有项目的当前状态，方便维护和更新。

## 状态类型

系统提供以下6种预定义状态：

### 1. `active` - 活跃开发中
- **颜色**: 绿色 (`text-green-400`, `bg-green-500/20`)
- **含义**: 正在积极开发和维护的项目
- **适用场景**: 新项目、正在重构的项目

### 2. `maintained` - 维护中
- **颜色**: 蓝色 (`text-blue-400`, `bg-blue-500/20`)
- **含义**: 定期维护，偶尔更新的项目
- **适用场景**: 稳定运行的项目、定期更新的工具

### 3. `completed` - 已完成
- **颜色**: 紫色 (`text-purple-400`, `bg-purple-500/20`)
- **含义**: 开发已完成的项目
- **适用场景**: 功能完整且不需要进一步开发的项目

### 4. `archived` - 已归档
- **颜色**: 灰色 (`text-gray-400`, `bg-gray-500/20`)
- **含义**: 不再维护的项目
- **适用场景**: 过时的项目、实验性项目

### 5. `experimental` - 实验性
- **颜色**: 黄色 (`text-yellow-400`, `bg-yellow-500/20`)
- **含义**: 实验性功能，可能不稳定
- **适用场景**: 概念验证、技术尝试

### 6. `planning` - 规划中
- **颜色**: 橙色 (`text-orange-400`, `bg-orange-500/20`)
- **含义**: 正在规划中的项目
- **适用场景**: 还未开始开发的项目

## 使用方法

### 1. 更新项目状态

在 `app/data/constants.ts` 文件中的 `PROJECT_CONFIGS` 数组中更新项目状态：

```typescript
export const PROJECT_CONFIGS: ProjectConfig[] = [
    {
        title: '栅格地图编辑器',
        subtitle: '基于栅格地图的寻路算法可视化仿真平台',
        icon: '🗺️',
        color: 'bg-blue-500/20',
        href: 'https://github.com/HeShen-1/GridMapEditor',
        status: 'active' // 更改这里的状态
    },
    // 其他项目...
]
```

### 2. 添加新状态类型

如果需要添加新的状态类型，在 `app/data/constants.ts` 中的 `PROJECT_STATUS_CONFIG` 对象中添加：

```typescript
export const PROJECT_STATUS_CONFIG: Record<string, ProjectStatus> = {
    // 现有状态...
    newStatus: {
        id: 'newStatus',
        label: '新状态',
        color: 'text-pink-400',
        bgColor: 'bg-pink-500/20',
        description: '新状态的描述'
    }
}
```

### 3. 使用状态组件

在需要显示项目状态的地方使用 `ProjectStatusBadge` 组件：

```tsx
import ProjectStatusBadge from '../components/ProjectStatusBadge'

// 基本使用
<ProjectStatusBadge statusId="active" />

// 显示描述
<ProjectStatusBadge 
    statusId="maintained" 
    showDescription={true} 
/>

// 自定义样式
<ProjectStatusBadge 
    statusId="experimental" 
    className="my-custom-class" 
/>
```

## 文件结构

```
app/
├── components/
│   └── ProjectStatusBadge.tsx      # 状态徽章组件
├── data/
│   └── constants.ts                # 状态配置和项目数据
├── types/
│   └── profile.ts                  # 类型定义
└── projects/
    └── page.tsx                    # 项目页面（使用状态组件）
```

## 最佳实践

1. **一致性**: 确保相同类型的项目使用相同的状态
2. **及时更新**: 定期检查和更新项目状态
3. **描述性**: 为新状态提供清晰的描述
4. **颜色选择**: 选择有意义的颜色来表示不同状态

## 示例

查看 `app/projects/page.tsx` 和 `app/components/home/ProjectsSection.tsx` 中的实际使用示例。 