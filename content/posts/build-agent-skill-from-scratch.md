---
title: "从零构建Agent Skill：让AI编码助手学会你的私有框架"
date: 2026-06-22
description: "手把手教你构建Agent Skill：四要素(SKILL.md/references/assets/scripts)、渐进式加载原理、描述写作技巧(写给模型看)、Gotchas积累方法论，以及实测+60%代码质量提升的A/B测试数据。"
tags: ["Skills","Agent","Claude Code","开发工具","Best Practices"]
category: "开发工具"
type: note
draft: false
cover: "/image/covers/build-agent-skill-from-scratch.svg"
---
## Skill的本质

Agent Skill不是一个API文档——它是**一个让LLM在特定领域做出正确决策的知识包**。好的Skill回答"在这个项目中，遇到这种情况应该怎么做"——这是通用训练数据无法提供的信息。

## Skill四要素

```
my-skill/
├── SKILL.md          # 核心指令（<500行）
├── references/       # 详细参考（按需加载）
│   ├── api.md
│   ├── patterns.md
│   └── migration.md
├── assets/           # 模板、配置文件
│   ├── template.tsx
│   └── .eslintrc.json
└── scripts/          # 辅助脚本
    └── scaffold.sh
```

### 1. SKILL.md（核心）

```markdown
---
name: my-framework-expert
description: >
  Expert in MyFramework v3 — API patterns,
  database migrations, testing best practices,
  deployment to MyCloud. Use when building
  or modifying MyFramework applications.
---

# MyFramework Expert

## Quick Start
```bash
npx create-myapp my-project
```

## Core Patterns
- Controllers: RESTful by default
- Services: Stateless, injectable
- Repositories: Always paginated

## Gotchas
- **2026-03**: DB migration lock timeout if >5s
  → Set `lock_timeout = '3s'`
- **2026-05**: Auth middleware order matters
  → `auth` before `rateLimit`

## References
- API details: see `references/api.md`
- Migration guide: see `references/migration.md`
```

### 2. references/（详细知识）

```markdown
# references/api.md
## MyFramework REST API Patterns

### Controller Conventions
```typescript
@Controller('users')
export class UserController {
  @Get()
  async findAll(@Query() query: UserQueryDto) {
    // Always return paginated results
    return this.userService.findAll(query)
  }
}
```
```

### 3. assets/（模板与配置）

### 4. scripts/（工具脚本）

## 渐进式加载原理

```
Session Start:
  → 加载所有Skill的元数据（name + description）
  → 上下文成本：每个Skill约100-200 tokens
  
User: "我要用MyFramework建一个新项目"
  → Claude匹配到 my-framework-expert Skill
  → 从磁盘加载 SKILL.md（~2K tokens）
  
Claude: "需要了解API具体用法"
  → 从磁盘加载 references/api.md（~3K tokens）
```

**关键**：完整内容只在需要时加载——98%的上下文成本节省。

## Skill vs MCP Server vs Hook

| 机制 | 目的 | 上下文成本 | 适合 |
|------|------|------------|------|
| **Skill** | 传授领域知识 | 启动：描述；按需：完整内容 | 教Claude框架/项目模式 |
| **MCP Server** | 连接外部工具/数据 | 启动：工具定义；按调用：输出 | 数据库访问、API调用 |
| **Hook** | 确定性自动化 | **零**（在Agent循环外运行） | 格式化、类型检查 |

**关键原则**：能用CLI搞定的不做MCP Server，能用MCP的不做Skill，能用Skill的不硬编码到CLAUDE.md。

## 开发流程

### Step 1: 识别需求

每次Claude在项目中犯错时——问自己：这个错误能写进Skill防止下次再犯吗？

### Step 2: 写描述（最关键的一步）

```yaml
# ❌ 太模糊
description: 帮助开发MyFramework项目

# ✅ 触发精准
description: >
  MyFramework v3 API patterns, Controller/Service/Repository
  architecture, Prisma migrations, Jest testing, MyCloud
  deployment. Use when building or modifying MyFramework
  apps, creating new endpoints, or debugging build errors.
```

**描述是写给模型的，不是写给人的。** 把关键词想象成搜索引擎的查询词——LLM正是用这些词做语义匹配。

### Step 3: 积累Gotchas

Gotchas是Skill中最高信号的部分——每个条目都是一个曾经真实发生过的失败：

```markdown
## Gotchas
- **2026-06-01**: 生产环境OOM → `node --max-old-space-size=4096`
- **2026-05-15**: CORS 配置在 middleware 中不生效 → 必须在 `app.ts` 中配置
- **2026-05-01**: DB迁移锁超时 → `lock_timeout = '3s'` + 重试
```

### Step 4: 不超过500行

500行是硬上限。超过就拆——把详细参考移到 `references/`，把长代码示例移到 `assets/`。

### Step 5: 测试触发

在实际对话中测试Skill是否在正确的时机被加载。如果触发时机不对——调整描述。如果触发了对但内容没帮上忙——调整SKILL.md。

## 自我改进循环（高级）

```
复杂任务 → 观察有效方法 → 提炼成Skill规则 → 
下次自动加载 → 继续改进
```

```typescript
// 自动提炼Hook示例
{
  "hooks": {
    "SessionEnd": [{
      "matcher": "",
      "command": "node scripts/distill-skill.js"
    }]
  }
}
```

## Skill市场

构建好的Skill可以发布到：
- **ClawHub**：OpenClaw的Skill市场
- **GitHub**：以repo形式分享
- **npm**：`npx skills add github:user/my-skill`
- **团队内部**：私有Git仓库

## 实战案例：+60%代码质量

revfactory项目A/B测试结果显示：使用结构化Agent Skills后，平均质量评分从49.5提升到79.3（+60%），输出方差降低32%。

关键改进点：
1. Skill明确禁止了常见反模式
2. Gotchas节防止了已知陷阱
3. 模板确保了代码风格一致性
4. 渐进式加载避免了上下文膨胀
