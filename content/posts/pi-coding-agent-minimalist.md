---
title: "Pi Coding Agent：极简主义终端编程代理的逆袭"
date: 2026-06-22
description: "仅4个工具+200 token提示词即达TerminalBench #2的Pi Coding Agent：极简哲学、15+LLM提供商、树形会话分支、状态化Cron任务，以及\"减法是更难的加法\"的架构思考。"
tags: ["Pi","终端编程","Agent","极简","开源"]
category: "开发工具"
type: note
draft: false
cover: "/image/covers/pi-coding-agent-minimalist.svg"
---
## "减法是更难的加法"

Pi Coding Agent由一个核心理念驱动：**Primitives, Not Features**（原语，不是功能）。当Claude Code、Cursor、Codex都在不断堆叠功能时，Pi选择了一条完全相反的路线——只用4个工具和~200个token的系统提示词，在TerminalBench 2.0上拿下**#2排名**。

## 核心哲学

> "Ship the minimal set of primitives. Let the community build the rest."

### 仅4个工具

| 工具 | 功能 |
|------|------|
| `read` | 读取文件 |
| `write` | 写入文件 |
| `edit` | 精确字符串替换 |
| `bash` | 执行Shell命令 |

没有MCP、没有子Agent、没有计划模式、没有权限门控、没有后台bash、没有todo管理。但这些**全部可以通过TypeScript扩展系统实现**。

## 关键特性

### 15+ LLM提供商
```bash
# 会话中随时切换模型
/model claude-sonnet-4-6
/model gpt-5.3
/model deepseek-v4
# Ctrl+L 快速切换
```

### 树形会话 + 分支
```bash
/tree           # 查看会话树
/fork my-test   # 创建分支尝试不同方案
/clone          # 克隆当前会话
```

### 状态化Cron任务
```yaml
# loops/default.yaml
schedule: "0 */6 * * *"  # 每6小时
task: "运行测试套件，如有失败自动修复"
memory: true              # 跨运行保留记忆
triage_inbox: true        # 失败时收入待处理箱
```

### 四种运行模式
- **TUI**：交互式终端界面
- **Print/JSON**：脚本化输出
- **RPC**：stdin/stdout JSONL（嵌入其他应用）
- **SDK**：编程式调用

### 扩展生态
- **25+生命周期钩子**：`onStart`, `onToolUse`, `onResponse`, `onError`...
- **社区50+扩展**：主题、游戏（Doom/Space Invaders在终端内运行）、子Agent、安全守卫、SSH执行
- **包生态**：通过npm或git共享扩展

## 性能：#2 TerminalBench 2.0

仅用Claude Opus 4.5 + 4个工具 + 200token提示词，Pi拿下了TerminalBench 2.0的**第2名**——击败了几乎所有功能更丰富的替代品。

这验证了一个核心论点：**简单的架构 + 优秀的模型 ≥ 复杂的架构 + 中等模型**。

## 安全哲学

Pi默认**YOLO模式**——没有审批弹窗。这在社区引发争议。

官方态度：**推荐在容器中运行**。如果你需要审批门控，社区扩展提供了plan模式和安全守卫。

## 安装与快速开始

```bash
npm install -g @mariozechner/pi-coding-agent
export ANTHROPIC_API_KEY=sk-ant-...
pi
```

## vs Claude Code

| | Pi | Claude Code |
|---|---|---|
| **工具数** | 4 | ~19 |
| **系统提示词** | ~200 tokens | ~数千tokens |
| **审批门控** | ❌ YOLO | ✅ 多级 |
| **MCP** | 扩展支持 | ✅ 内置 |
| **Workflows** | ❌ | ✅ 动态 |
| **扩展系统** | ✅ 25+ hooks | ✅ Skills/Hooks |
| **TerminalBench** | #2 | - |
| **开源** | ✅ | ❌ |

## 适合谁？

✅ **极简主义者**——相信"Do less"哲学的开发者
✅ **高级用户**——自己有能力审查Agent输出，不需要审批门控
✅ **扩展开发者**——想构建自己的Agent工具链
✅ **容器化工作流**——在隔离环境中运行YOLO模式

❌ **团队协作**——缺少权限管理
❌ **新手**——缺少安全护栏
❌ **需要GUI**——纯终端工具
