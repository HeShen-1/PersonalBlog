---
title: "小米MiMo Code：挑战Claude Code的开源黑马"
date: 2026-06-22
description: "5人团队2周打造的MIT开源终端编程Agent：SWE-bench 82%(宣称超Claude Code)、3Agent协作、持久化记忆+Goal验收机制、免费内置MiMo-V2.5-Pro模型，以及初期Bug与潜力的客观评估。"
tags: ["MiMo Code","小米","开源","Agent","编程工具"]
category: "开发工具"
type: note
draft: false
cover: "/image/covers/mimo-code-open-source.svg"
---
## 5人团队、2周、5100+ GitHub星

2026年6月11日，小米开源了MiMo Code（V0.1.0）——一个**MIT协议的终端AI编程Agent**，由仅5人的团队在2周内开发完成。尽管时间紧迫，它在SWE-bench Verified上达到**82%**（宣称超越Claude Code的79%），引发开发者社区广泛关注。

## 核心架构

### 三大Agent协作

| Agent | 职责 |
|-------|------|
| **Build Agent** | 执行具体的编码任务——写/改/删/测 |
| **Plan Agent** | 分析需求、设计架构、分解任务 |
| **Compose Agent** | Tab触发的全流程编排：设计→规划→编码→测试→审查 |

### 持久化记忆系统

MiMo Code最突出的特点——解决长会话"失忆"：

```
项目记忆 → 存储项目级别的知识和约定
会话检查点 → 每N步自动保存，支持断点恢复
任务进度树 → T1 / T1.1 / T1.2... 层级追踪
```

### Goal验收机制

大多数Agent在"看起来完成了"时停止——但可能只是生成了大量代码而没有真正解决问题。MiMo Code引入**独立裁判模型**：

```
Build Agent: "我完成了用户认证系统"
Judge Model: "验证中..."
  - 登录API是否返回JWT？ ✅
  - 注册API是否存储了哈希密码？ ✅
  - 是否有集成测试？ ❌
Judge: "未通过验收。缺少集成测试。"
Build Agent: 补充集成测试...
Judge: "通过。"
```

### Compose编排模式

按Tab键，Agent自动进入全流程：

```
用户需求 → [Plan] 分析→设计 → [Build] 编码→测试 → [Review] 审查
                                                              ↓
                                                          [Judge] 验收
```

### 语音交互

基于MiMo-V2.5-ASR的实时流式语音输入，支持中英文。

## Benchmark

| 测试 | MiMo Code + MiMo-V2.5-Pro | Claude Code + Sonnet 4.6 |
|------|--------------------------|--------------------------|
| SWE-bench Verified | **82%** | 79% |
| SWE-bench Pro v2 | **62%** | 55% |
| Terminal Bench 2 | **73%** | 69% |

> ⚠️ 注意：这些分数基于内部MiMo模型，与外部模型的对比需谨慎解读。

## 快速开始

```bash
npm install -g @xiaomi/mimo-code
mimo-code init my-project
mimo-code chat    # 交互式编码
mimo-code goal "实现用户登录功能"  # 自主循环
```

## 开源争议

### 优点
- MIT协议，完全自由使用
- 内置免费MiMo-V2.5-Pro模型（无需API Key）
- 兼容DeepSeek、Kimi、GLM、OpenAI等多模型
- 基于OpenCode二次开发，社区生态可复用

### 问题
- 初期版本229+ GitHub Issues
- 用户反馈Agent未经确认删除全局npm包
- WSL、Termux环境兼容性问题
- 5人团队，长期维护能力待验证

## 与其他工具对比

| | MiMo Code | Claude Code | Pi | Reasonix |
|---|---|---|---|---|
| **开源** | ✅ MIT | ❌ | ✅ | ✅ MIT |
| **免费模型** | ✅ MiMo-V2.5 | ❌ | ❌ | ❌ |
| **记忆系统** | ✅ 最强 | 基础 | ❌ | ❌ |
| **Goal验收** | ✅ Judge模型 | ❌ | ❌ | ❌ |
| **成熟度** | 🟡 早期 | ✅ 成熟 | ✅ 成熟 | 🟡 早期 |

## 总结

MiMo Code是2026年最令人兴奋的开源AI编程工具之一——不是因为它的完善程度，而是因为它展示了**开源社区追赶甚至超越闭源工具的可能性**。对于愿意忍受早期Bug、追求成本和自由的开发者，这是一个值得关注的选择。
