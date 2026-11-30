---
title: "Google Antigravity 2.0 全解析：Agent优先的下一代开发平台"
date: 2026-06-22
description: "Google I/O 2026发布的Antigravity 2.0五屏统一(桌面/CLI/SDK/API/企业)、动态子Agent并行、原生语音编码、定时后台任务，与Cursor/Codex的差异化对比。"
tags: ["Google","Antigravity","IDE","Agent","开发工具"]
category: "开发工具"
type: note
draft: false
cover: "/image/covers/google-antigravity-2-0.svg"
---
## 版本演进

| 时间 | 里程碑 |
|------|--------|
| 2025年11月 | Antigravity 1.0 免费公测发布 |
| 2026年2月 | 支持 Gemini 3.1 Pro |
| 2026年5月19日 | **Antigravity 2.0**，Google I/O 2026 |

Google Antigravity定位为**"Agent-first开发平台"**，是Google DeepMind对AI编程工具(Cursor/Windsurf/Claude Code)的回应。

## 五屏统一：2.0的全栈覆盖

| 屏幕 | 描述 |
|------|------|
| **Desktop App 2.0** | 独立Agent-first IDE，动态子Agent、定时任务、语音指令 |
| **Antigravity CLI** | 终端Agent创建与编排（替代Gemini CLI） |
| **Antigravity SDK** | 编程式访问Agent Harness，构建自定义Agent |
| **Managed Agents** | Serverless Agent工作流 API——Google运行Agent循环 |
| **Gemini Enterprise** | SSO、审计日志、VPC控制、BigQuery |

## 核心特性

### 动态子Agent
Agent可以生成专门的子Agent并行运行：
```text
用户："为这个微服务项目写测试"
Agent：
  ├─ 子Agent 1: 写 auth 模块测试
  ├─ 子Agent 2: 写 api 模块测试
  ├─ 子Agent 3: 写 db 模块测试
  └─ 子Agent 4: 写 frontend 模块测试
  （4个并行执行）
```

### 定时后台任务
```text
/schedule "每晚12点运行安全扫描"
/schedule "每周一早上检查依赖更新"
/schedule "PR合并后自动运行集成测试"
```

### 原生语音指令
`"find where authentication logic is"` → Agent定位并打开文件
`"run the user registration test"` → Agent执行测试并报告结果

### Slash Commands
- `/goal` — 设定目标，Agent循环执行直到完成
- `/grill-me` — Agent追问澄清问题
- `/browser` — 在Agent工作区中打开浏览器
- `/schedule` — 创建定时任务

## 模型支持与定价

| 模型 | 定位 |
|------|------|
| **Gemini 3.5 Flash** | 默认，优化Agent速度（~700-800 tokens/s） |
| Gemini 3 Pro / 3.1 Pro | 深度推理 |
| Claude Sonnet 4.5 | Anthropic模型选项 |
| GPT-OSS | 开源模型支持 |

| 计划 | 月费 |
|------|------|
| Pro（含Google AI Pro $20） | $20/月 |
| AI Ultra | $100/月（5× Pro限制） |
| AI Ultra Premium | $200/月（20× Pro限制） |

## 差异化优势

### 与Cursor对比
| | Antigravity | Cursor |
|---|---|---|
| **多Agent** | ✅ 动态子Agent | ✅ worktree并行 |
| **定时任务** | ✅ /schedule | ✅ Automations |
| **语音** | ✅ 原生 | ❌ |
| **Android开发** | ✅ 一键构建 | ❌ |
| **Firebase部署** | ✅ 内置 | ❌ |
| **Google生态** | ✅ AI Studio/Cloud/BigQuery | ❌ |

### Google内部使用

Google开发了内部工具"**Agent Smith**"（基于Antigravity），自动化编程和公司内其他任务。据报告由于需求过大，"暂时限制访问"。

## 推荐场景

✅ **最适合**：Google Cloud/Android/Firebase用户、需要多Agent并行的团队、想从单一IDE扩展到全平台的企业

⚠️ **考虑替代**：深度依赖VS Code生态（用Cursor）、仅需轻量终端Agent（用Claude Code/Pi）
