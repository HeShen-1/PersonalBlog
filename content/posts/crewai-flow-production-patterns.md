---
title: "CrewAI多智能体编排进阶：Flow模式、结构化输出与生产部署"
date: 2026-06-22
description: "CrewAI四大编排模式(顺序/层级/并行/Flow事件驱动)、Per-Agent LLM降本策略、Pydantic结构化输出、Guardrails+重试机制，以及OpenTelemetry生产可观测性。"
tags: ["CrewAI","多Agent","Agent","Python","编排"]
category: "人工智能"
type: note
draft: false
cover: "/image/covers/crewai-flow-production-patterns.svg"
---
## 从Demo到生产的跨越

CrewAI在2025-2026年完成了从"多Agent Demo工具"到"生产级多Agent编排框架"的关键跃迁。核心转变：**Flow for orchestration → Crew for complex autonomous subtasks → Per-agent LLM right-sizing → Pydantic structured outputs → Guardrails with retries → OpenTelemetry tracing → LLM-as-judge evaluation.**

## 四大编排模式

### A. 顺序管道

```python
crew = Crew(
    agents=[researcher, analyst, writer],
    tasks=[research_task, analysis_task, report_task],
    process=Process.sequential,
    memory=True
)
# Researcher → Analyst → Writer
```

### B. 层级管理

```python
crew = Crew(
    agents=[researcher, writer, reviewer],
    tasks=[...],
    process=Process.hierarchical,
    manager_agent=manager,
    manager_llm="claude-opus-4-6"  # 更强的模型做协调
)
# Manager动态分配任务
```

### C. 并行执行

```python
research_task = Task(
    description="Research {topic}",
    agent=researcher,
    async_execution=True  # 与其他异步任务并行
)
```

### D. Flow（事件驱动）——2025+推荐

```python
from crewai.flow import Flow, start, listen, router

class ArticleFlow(Flow[ArticleState]):
    @start
    def research(self):
        # 启动研究流程
        ...
    
    @listen(research)
    def analyze(self):
        # 根据研究结果决定分支
        ...
    
    @router(analyze)
    def route(self):
        if self.state.needs_revision:
            return "revise"
        return "publish"
```

> **官方指引**："Start with a Flow, use a Crew within a Flow step when a specific complex task requires autonomous agents."

## 生产实践

### Per-Agent LLM降本策略

```python
researcher = Agent(
    role="Researcher",
    llm="gemini/gemini-2.5-flash",  # 便宜+快速，适合工具密集型
    tools=[SerperDevTool(), scraping_tool]
)

analyst = Agent(
    role="Analyst",
    llm="claude-sonnet-4-6",  # 最佳结构化输出
)

editor = Agent(
    role="Editor",
    llm="claude-opus-4-6",  # 大上下文处理所有上游输出
    reasoning=True
)
```

成本分配原则：Flash做搜索 → Sonnet做结构化 → Opus做决策。

### Pydantic结构化输出

```python
from pydantic import BaseModel

class AnalysisReport(BaseModel):
    trend_name: str
    market_size: str
    key_players: list[str]
    growth_forecast: str
    confidence: float

analysis_task = Task(
    description="Analyze top AI trends",
    expected_output="Structured analysis",
    output_pydantic=AnalysisReport  # Schema约束
)
```

### Guardrails + 重试

```python
Task(
    description="Write report on {topic}",
    expected_output="Structured markdown report",
    guardrail=lambda output: len(output) > 200,  # 最小质量门
    max_retries=2
)

# 输入验证
from src.safety import validate_question
question = validate_question(user_input)  # 不安全输入直接拒绝
```

### 记忆架构

```python
crew = Crew(
    agents=[...],
    tasks=[...],
    memory=True,  # 短时+长时+实体+上下文 四层记忆
    knowledge_sources=[
        TextFileKnowledgeSource("knowledge/company_brief.txt")
    ]
)
```

### 韧性模式

```python
from src.resilience import with_retry, run_with_timeout

@with_retry(max_retries=3, initial_wait=1.0, exceptions=(ConnectionError,))
def search_web(query): ...

result = run_with_timeout(crew.kickoff, 60, inputs={"topic": "AI trends"})
```

## 可观测性

- **OpenTelemetry** 生产追踪
- **Langfuse / Phoenix / AgentOps** Agent专项监控
- **`crewai test -n 3`** LLM-as-judge评估套件
- **`crewai flow plot`** 渲染Flow为HTML图

## 模式速查

| 模式 | 适用场景 |
|------|----------|
| **Sequential** | 线性管道（研究→分析→撰写） |
| **Hierarchical** | 复杂工作流需动态分配 |
| **Parallel/Async** | 独立Agent任务互不依赖 |
| **Flow** | 生产系统有分支、循环、状态 |
| **Hybrid** | Flow包裹Crew处理管道中的复杂步骤 |
| **Debate/Swarm** | 对抗验证、多视角推理 |

## 快速启动

```bash
pip install crewai crewai[tools]
crewai create crew my_project
crewai install
crewai run          # 自动检测crew vs flow
crewai test -n 3    # LLM-judge评估
crewai flow plot    # 渲染Flow图
crewai train -n 5   # 人机协同训练
```
