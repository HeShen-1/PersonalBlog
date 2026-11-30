---
title: "LangChain vs LangGraph 1.0：技术选型与架构演进"
date: 2026-06-22
description: "深度解析LangChain v1.0底层已构建在LangGraph之上的架构真相，同一任务的双框架代码对比，以及\"何时用高层封装，何时直接控制状态图\"的决策框架。"
tags: ["LangChain","LangGraph","Agent","Python","架构设计"]
category: "人工智能"
type: note
draft: false
cover: "/image/covers/langchain-vs-langgraph-2026.svg"
featured: true
---
## 核心结论

**二者不是竞争关系，而是同一技术栈的不同抽象层级。** LangChain v1.0的Agent底层已经构建在LangGraph之上。真正的问题不是"选哪个"，而是"你需要高层封装还是直接控制状态图"。

## 定位差异

| 维度 | LangChain 1.0 | LangGraph 1.0 |
|------|--------------|---------------|
| **本质** | 高层Agent框架（工具包） | 底层编排运行时（状态机引擎） |
| **工作流模型** | LCEL管道（类DAG） | 有向图状态机（支持循环、分支） |
| **状态管理** | 隐式，依赖外部存储 | 显式TypedDict Schema + 内置持久化 |
| **适合** | 快速原型、RAG管道、线性流程 | 多Agent协作、条件分支、人工干预 |
| **复杂度** | 低——概念少，入门快 | 高——需定义节点、边、状态Schema |
| **GA时间** | 2025年10月22日 | 2025年10月22日 |

## 代码对比（同一任务）

### LangChain：线性，简洁

```python
from langchain.agents import create_agent

agent = create_agent(
    model="claude-sonnet-4-6",
    tools=[search_tool, calculator, file_tool],
    system_prompt="你是代码审查专家"
)

# 一句话启动
result = agent.invoke({
    "messages": [{"role": "user", "content": "审查这个PR的代码变更"}]
})
```

⭐ 优势：**1分钟能跑起来。** 但遇到需要"置信度低时回跳检索更多上下文"的场景，就得在外部写一堆if/else手动拼状态。

### LangGraph：灵活，完整控制

```python
from langgraph.graph import StateGraph, START, END
from typing import TypedDict, Annotated

class ReviewState(TypedDict):
    diff: str
    context: str
    analysis: str
    review: str
    confidence: float
    iterations: int

graph = StateGraph(ReviewState)

graph.add_node("get_context", context_node)
graph.add_node("analyze", analysis_node)
graph.add_node("review", review_node)

# 条件边：置信度低于0.7? 回跳到获取更多上下文
graph.add_conditional_edges("analyze", should_loop, {
    "fetch_more_context": "get_context",
    "write_review": "review"
})

graph.add_edge("get_context", "analyze")
graph.add_edge("review", END)
graph.set_entry_point("get_context")

pipeline = graph.compile()
```

⭐ 优势：**原生支持循环、条件路由、状态持久化。** 置信度不够自动回跳获取更多上下文，不需要手写状态管理。

## 何时用哪个

### 只用LangChain

- 简单RAG管道（检索→增强→生成）
- 单轮问答、内容摘要
- 快速原型验证（POC）
- 无状态的独立任务
- 团队刚接触AI开发

### 需要LangGraph

- **条件分支**：根据中间结果动态路由
- **循环/重试**：工具调用失败自动重试、置信度低回跳
- **Human-in-the-Loop**：关键决策暂停等人工审批
- **多Agent协作**：Agent间互相调用和任务分配
- **长时间运行**：Checkpoint持久化，支持断点续传
- **持久化状态**：跨会话保持上下文

### 生产实战：混用

```
外层编排（事件路由、重试管理、Agent调度）→ LangGraph
内层链（格式化、摘要、结构化输出）→ LangChain LCEL
```

## 关键机制对比

### 状态管理

| | LangChain | LangGraph |
|---|---|---|
| **状态定义** | 隐式（消息列表） | 显式 TypedDict |
| **状态更新** | `.invoke()` 单次 | 每个节点写入，自动持久化 |
| **跨会话** | 需自建 | `PostgresSaver` 开箱即用 |
| **列表追加** | `+` | `Annotated[list, add]` 原生支持 |

### 错误处理

| | LangChain | LangGraph |
|---|---|---|
| **重试** | 外部while循环 | 条件边自动重试 |
| **回退** | 手动实现 | `fallback` 节点 |
| **超时** | 工具级 | 图级 `timeout` |
| **中断恢复** | ❌ | ✅ `interrupt()` + 恢复 |

## Human-in-the-Loop

LangGraph的杀手级特性：

```python
# 在执行关键操作前暂停，等待人工审批
graph.add_node("approve_deploy", approve_node, interrupt_before=True)

# 暂停后：
# 1. 状态持久化到Postgres
# 2. 发送审批通知（Slack/Email）
# 3. 人工审批后：
pipeline.update_state(config, {"approved": True})
pipeline.invoke(None, config)  # 从暂停点继续
```

## 生产环境采用

| 公司 | 用途 |
|------|------|
| **Klarna** | 客服助手，处理2/3客服对话，解决时间-80% |
| **LinkedIn** | Text-to-SQL多Agent编排 |
| **Uber** | 代码迁移Agent组织级部署 |
| **Elastic** | 搜索优化Agent |
| **Cloudflare** | 基础设施管理Agent |

## 迁移路线图

```
Step 1: LangChain create_agent 快速验证
          ↓
Step 2: 撞墙（需要循环/条件/持久化）
          ↓
Step 3: 降到 LangGraph StateGraph
          ↓
Step 4: 提取可复用组件
          ↓
Step 5: LangSmith全链路追踪
```

> **底线原则：简单线性流程用LangChain更快；一旦涉及多Agent、条件逻辑、重试或持久化状态——LangGraph是唯一解。**
