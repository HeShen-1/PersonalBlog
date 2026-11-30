---
title: "LangGraph 生产级多Agent编排：七大实战模式"
date: 2026-06-22
description: "LangGraph 1.0的七大生产模式(ReAct循环/顺序流水线/散集Saga/监督者门控/状态检查点/Human-in-the-Loop/审查批评循环)、状态管理最佳实践与400+企业部署经验。"
tags: ["LangGraph","Agent","多Agent","Python","生产部署"]
category: "人工智能"
type: note
draft: false
cover: "/image/covers/langgraph-production-patterns.svg"
featured: true
---
## LangGraph 1.0：状态机引擎成熟

LangGraph于2025年10月发布1.0 GA，成为**首个稳定的持久化Agent框架**。已部署在Uber、JPMorgan、LinkedIn、Cisco、Klarna、Elastic、GitLab、Rakuten等400+企业的生产环境中，Q1 2026月下载量达**34.5M**。

## 七大生产模式

### 模式1：单Agent ReAct循环

最基础的生产模式。Agent自主规划、执行、自我修正：

```python
def react_loop(state: AgentState):
    thought = llm.invoke(state.messages)  # "我需要先搜索资料"
    action = parse_action(thought)         # search_tool("资料")
    observation = execute(action)          # 搜索结果
    state.messages.extend([thought, observation])
```

**适合**：开放式任务——研究、分析、探索性编程

### 模式2：多Agent顺序流水线

```python
# 数据合同：每个Agent定义输入/输出Schema
class ResearchOutput(TypedDict):
    findings: str
    sources: list[str]

class AnalysisOutput(TypedDict):
    insights: str
    confidence: float

graph.add_node("researcher", researcher_node)
graph.add_node("analyst", analyst_node)
graph.add_edge("researcher", "analyst")  # 结构化输出传递
```

**关键**：清晰的JSON Schema防止上下文污染。

### 模式3：散集（Scatter-Gather + Saga）

```python
# 并行启动多个Agent
scatter_tasks = [
    Send("market_analyst", {"sector": "AI"}),
    Send("competitor_analyst", {"company": "OpenAI"}),
    Send("trend_analyst", {"timeframe": "2026"}),
]

# 汇总结果
def gather_results(state):
    all_findings = [state[f"finding_{i}"] for i in range(3)]
    return {"synthesis": synthesize(all_findings)}

# Saga补偿：并行Agent失败时回滚
def compensate(state):
    for completed in state.completed_tasks:
        rollback(completed)
```

### 模式4：监督者门控

```python
class SupervisorState(TypedDict):
    task: str
    next_worker: str  # 动态路由
    policy_violations: list[str]

def supervisor(state):
    if is_complex(state.task):
        return {"next_worker": "senior_dev"}
    elif state.policy_violations:
        return {"next_worker": "human_reviewer"}  # 拒绝执行
    else:
        return {"next_worker": "junior_dev"}

# 重启死掉的Agent、拒绝违规操作、审计一切
```

这是最常见的多Agent生产模式——中心监督者控制全局。

### 模式5：状态检查点 + 长时间运行

LangGraph的核心能力：**每个节点执行后自动持久化状态**。工作流崩溃后从精确的最后一个完成节点恢复：

```python
from langgraph.checkpoint.postgres import PostgresSaver

with PostgresSaver.from_conn_string(DB_URL) as checkpointer:
    checkpointer.setup()
    graph = builder.compile(checkpointer=checkpointer)
    
# 即使进程崩溃，状态也安全存储在Postgres中
# 重启后从精确的暂停点继续
```

### 模式6：Human-in-the-Loop

```python
graph.add_node("execute_trade", trade_node)

# 在执行前暂停（非破坏性）
graph.compile(
    checkpointer=checkpointer,
    interrupt_before=["execute_trade"]
)

# 工作流暂停 → 发Slack通知 → 人工审批 → 继续
```

四个控制面：**kill switch、escalation、approval、throttling**。

### 模式7：审查-批评反馈循环

```python
graph.add_node("generate_code", generator_node)
graph.add_node("review_code", critic_node)

graph.add_conditional_edges("review_code", quality_gate, {
    "approved": END,       # 质量过关
    "rejected": "revise",  # 需要修改
    "needs_context": "fetch_docs",  # 缺少上下文
})
```

独立的批评Agent验证输出——对代码生成、法律内容、金融分析等高精度场景不可替代。

## 状态管理：最关键的架构决策

### 状态Schema设计规则

```python
class AgentState(TypedDict):
    # 使用 Annotated[list, add] 防止并行分支的静默覆盖
    messages: Annotated[list, add]       # ← 关键！
    findings: Annotated[list, add]
    errors: Annotated[list, add]
    
    # 瞬态值用普通类型
    current_step: str
    approval_granted: bool
    iteration_count: int
```

**血泪教训：多家团队报告状态膨胀到3MB时，每次checkpoint写入耗时600ms。修剪到仅存ID后降至12ms。**

### 检查点器选择

| 检查点器 | 存储 | 适用 |
|----------|------|------|
| `MemorySaver` | 内存字典 | 开发阶段 |
| `SqliteSaver` | SQLite | 单机生产 |
| `PostgresSaver` | PostgreSQL | 多实例生产 |

## 2026年行业反思

ThoughtWorks在2026年4月**将LangGraph移出"推荐采用"**状态：

> "把每个多Agent系统都建模为带全局共享状态的有向图——不总是最优方案。Pydantic AI的方案（简单Agent通过代码执行通信，有需要时才加图结构）通常产生更精简、更高效的系统。"

**指导**：从Provider SDK + MCP + Postgres开始。只在需要状态持久化、人工审批门控或复杂分支时才引入LangGraph。

## 生产教训

1. **先写确定性脚手架**——LLM只用于真正模糊的决策；路由、格式化、错误处理用确定性代码
2. **部署前先建Infrastructure**——LangSmith追踪每个工具调用、每个状态转换
3. **记忆是设计决策，不是功能开关**——大多数生产Agent需要的记忆少于设计者假设的
4. **为循环设硬上限**——`iteration_count >= 15 → force_finalize`
5. **5个Agent以上的系统没有trace-level eval根本无法调试**
