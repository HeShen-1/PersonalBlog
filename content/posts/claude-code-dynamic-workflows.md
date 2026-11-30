---
title: "Claude Code动态Workflows：Agent为自己编写编排引擎"
date: 2026-06-22
description: "Anthropic 2026年6月发布的JavaScript工作流引擎深度解读：六大编排模式(Classify-and-act/Fan-out/Adversarial/Tournament/Loop-until-done)、子Agent独立上下文隔离与可恢复执行。"
tags: ["Claude Code","Workflows","Agent","Harness","编排"]
category: "人工智能"
type: note
draft: false
cover: "/image/covers/claude-code-dynamic-workflows.svg"
featured: true
---
## 2026年6月：Agent Harness的重大进化

Anthropic在2026年6月发布了Claude Code的一项突破性能力——**动态Workflows**。Claude Code现在可以在运行时**为自己编写JavaScript编排文件**，生成和协调子Agent来完成任务。

这解决了单上下文窗口工作的三大失败模式：

| 失败模式 | 描述 | Workflows如何解决 |
|----------|------|-------------------|
| **Agentic Laziness** | 中途停止，声称部分完成即全部完成 | 独立子Agent必须完成各自任务，结果集合才算完成 |
| **Self-Preferential Bias** | 当被要求验证/评判自己的输出时偏向自己 | 对抗验证：独立Agent评判，主Agent无法干预 |
| **Goal Drift** | 多轮后渐渐偏离原始目标 | 结构化output schema强制每个Agent回到目标 |

## 六大编排模式

### 1. Classify-and-Act
```
用户请求 → 分类器Agent判断类型 → 路由到对应专业Agent
```
**适合**：多类型任务混合（重构/安全扫描/文档/测试）

### 2. Fan-Out-and-Synthesize
```
主任务 → 拆分为N个独立子任务 → N个Agent并行执行 → 汇总合成
```
**适合**：代码审计、大规模迁移、多模块重构

### 3. Adversarial Verification
```
Agent-A生成结果 → Agent-B独立评判 → 不通过打回重做
```
**适合**：安全审查、代码质量把关、避免自偏好偏差

### 4. Generate-and-Filter
```
生成大量候选 → 按评分标准过滤 → 去重 → 产出精品
```
**适合**：创意方案、测试用例生成、命名建议

### 5. Tournament
```
N个Agent竞争同一任务 → 两两对比评判 → 胜出者合成
```
**适合**：架构决策、关键算法实现

### 6. Loop-Until-Done
```
持续生成Agent → 检查停止条件 → 不满足继续
```
**适合**：Bug搜索（直到0个新bug）、覆盖率优化

## Workflows vs 传统单Agent

```javascript
// 传统：单Agent按顺序做所有事
agent("审查全部代码，找安全问题")  // 易遗漏、慢

// Workflows：并行 + 对抗验证
const findings = await parallel(
  ["auth", "api", "db", "frontend"].map(area => 
    () => agent(`审查${area}模块的安全问题`, {schema: FINDINGS})
  )
)

const verified = await parallel(
  findings.flat().map(f => 
    () => agent(`验证这真的是一个漏洞: ${f.title}`, {schema: VERDICT})
  )
)

// 只报告经过独立验证的真正漏洞
return verified.filter(v => v.isReal)
```

## 关键特性

- **子Agent独立上下文窗口**：每个子Agent有独立的上下文，不受主会话污染
- **可恢复执行**：Workflow JavaScript持久化到磁盘，会话中断后可继续
- **模型选择**：每个子Agent可指定不同模型
- **Worktree隔离**：`isolation: 'worktree'` 让Agent在独立的git环境中工作

## 何时使用

✅ **应该用**：深度研究、根因调查、对抗验证、大规模排序/分类、迁移/重构、记忆挖掘、探索性任务

❌ **不该用**：日常编码（开销不划算）、简单修复、明确的单文件修改

## Workflow触发

在工作流脚本中调用`agent()`即可触发动态Workflows。用户输入关键词`ultracode`强制启用。

## 行业意义

Claude Code动态Workflows代表了Agent设计的范式转变：**Agent不仅能执行任务，还能设计和生成执行任务的最佳编排结构**。这是从"手写静态工作流"到"Agent动态生成最优工作流"的飞跃。

结合LangChain的Harness改进（52.8%→66.5%，仅靠改进Harness不换模型）的案例，整个行业在2026年达成的共识是：**Harness质量 > 模型选择**。
