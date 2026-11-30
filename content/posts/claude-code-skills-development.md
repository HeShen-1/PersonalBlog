---
title: "Claude Code Skills 开发完全指南：让AI编码助手学会你的项目"
date: 2026-06-22
description: "系统讲解Claude Code Skills的九大类别(Anthropic内部实践)、渐进式加载机制、SKILL.md最佳实践与避坑指南，手把手教你从零构建可复用的Agent Skill。"
tags: ["Claude Code","Skills","Agent","开发工具","Best Practices"]
category: "技术文档"
type: note
draft: false
cover: "/image/covers/claude-code-skills-development.svg"
featured: true
---
## Skills 是什么？

Skills 是 Claude Code 的核心扩展机制——它们是**文件夹**（不是单个markdown文件），包含 `SKILL.md` 和可选的脚本、模板、参考文档。与 Rules（静态的、始终生效的上下文）不同，Skills 采用**渐进式加载**：元数据在会话启动时加载，完整内容仅在Claude判定该Skill相关时才加载。

## 九大Skill类别

Anthropic 内部根据实际使用总结出九大类别：

| # | 类别 | 用途 | 典型实例 |
|---|------|------|----------|
| 1 | **库/API参考** | 解释库的用法、SDK调用、CLI使用，含避坑指南 | `nextjs-16-complete-guide` |
| 2 | **产品验证** | 测试/验证代码是否工作 | Playwright E2E、tmux测试 |
| 3 | **数据获取分析** | 连接监控/数据栈 | BigQuery查询、Grafana面板 |
| 4 | **业务流程自动化** | 自动化重复工作流 | 站会、创建Ticket、回顾总结 |
| 5 | **代码脚手架** | 生成框架模板代码 | `create-next-app`、Prisma Schema |
| 6 | **代码质量审查** | 强制执行风格规范、对抗性审查 | ESLint规则、安全扫描 |
| 7 | **CI/CD部署** | 拉取、推送、部署，含冒烟测试和自动回滚 | Vercel Deploy、Docker Build |
| 8 | **Runbooks** | 症状→多工具调查→结构化报告 | 内存泄漏诊断、P95延迟排查 |
| 9 | **基础设施运维** | 例行维护，含破坏性操作的护栏 | 数据库迁移、K8s滚动更新 |

## SKILL.md 最佳实践

### 1. 描述是写给模型的，不是写给人的

```yaml
# ❌ 对人类友好的描述
description: 帮助你管理Next.js项目

# ✅ 对模型有效的描述（触发器匹配字符串）
description: Next.js 16 App Router project setup, Turbopack configuration,
  use cache directive, MCP DevTools, React Server Components patterns
```

### 2. 不要陈述显而易见的事

如果Claude已经知道React的基础知识，Skills不需要重复React官方文档——除非这个项目有特定的用法约定。

### 3. 建立「Gotchas」节

随着时间积累，**失败点**是最高信号的内容：

```markdown
## Gotchas (踩过的坑)

- **2026-03**: `use cache` 与 Server Actions 同时使用会导致缓存key冲突，
  必须在 `next.config.ts` 中配置 `cacheComponents.cacheLife: 'hours'`
- **2026-04**: Tailwind v4的 `@theme` 不会自动生成 `text-*` 的font-size，
  需要手动定义 `--text-*` 变量
```

### 4. 利用文件系统做渐进式加载

```
my-skill/
├── SKILL.md          # 主文件，<500行
├── references/
│   ├── api.md        # 详细API参考
│   ├── patterns.md   # 设计模式
│   └── migration.md  # 迁移指南
├── assets/
│   └── template.tsx  # 模板文件
└── scripts/
    └── validate.sh   # 验证脚本
```

### 5. 不要替Claude做决定

Skills提供的是*信息*而非*命令*。让Claude根据具体情境灵活运用。

### 6. 给Claude脚本，让Claude生成代码

不要手写大量模板代码——给Claude辅助库，让它把精力花在组合上。

### 7. 用文件做持久化状态

使用append-only日志文件或 `$CLAUDE_PLUGIN_DATA` 实现跨会话状态：

```bash
echo "[$(date -Iseconds)] milestone: implemented auth" >> .claude/session.log
```

### 8. 利用on-demand hooks

Skills可以包含仅在调用时生效的hooks：

```json
{
  "hooks": {
    "PostToolUse": [{
      "matcher": "Write|Edit",
      "command": "npx prettier --write \"$FILE_PATH\""
    }]
  }
}
```

## Skill开发流程

### Step 1: 从Rules开始

先把你希望Claude记住的信息写到 `.claude/rules/` 中。只有当你发现某条规则只在特定任务中才需要，才考虑提取为Skill。

### Step 2: 定义触发条件

Skill的 `description` 是最关键的——它决定了Claude何时加载这个Skill。写的时候想象你是Claude，看到什么关键词会认为这个Skill相关？

### Step 3: 编写SKILL.md

遵循500行上限。内容结构：
- 快速入门（最常用的20%）
- 核心概念
- 最佳实践
- Gotchas
- 参考链接

### Step 4: 测试触发

在真实对话中测试Skill是否在正确的时机被加载。调整描述直到触发准确。

### Step 5: 迭代优化

每次Claude犯错误时，问自己：这个错误能不能写进Skill里防止下次再犯？

## 常见模式

### 自我改进Agent

```
复杂任务 → 提取有效方法 → 保存/更新Skill → 下次会话重新发现
```

开源的 `claude-self-improving-skills` 提供了完整的循环：
- 工具调用累积到阈值时自动触发提炼
- 专用提炼子Agent创建/更新Skill
- 编辑前备份、验证、自动回滚
- 30天未使用的Skill自动归档

### Skills vs MCP Servers vs Hooks

| 机制 | 用途 | 上下文成本 | 何时用 |
|------|------|------------|--------|
| **Skills** | 可复用领域知识 | 描述在启动时，内容按需加载 | 教Claude特定框架/项目模式 |
| **MCP Servers** | 外部工具/API连接 | 工具定义在启动时，输出按调用 | 数据库访问、网页搜索、第三方服务 |
| **Hooks** | 确定性自动化 | 零（在Agent循环外运行） | 格式化、类型检查、pre-commit验证 |

关键原则：**CLI优于MCP**。`gh`、`uv`、`gcloud` 等成熟的CLI工具比加载多个MCP服务器更高效、更可调试、上下文消耗更低。

## 推荐资源

- Anthropic官方Skills课程（Skilljar）
- `agentic-harness-patterns-skill`（GitHub开源，6个模式章节+11个深度参考）
- Claude Code Field Guide（Lawwu的实践最佳实践集）
