---
title: "Agent Skills：构建智能AI代理的核心能力体系"
date: 2025-01-21
description: "系统性地探讨Agent Skills的设计哲学、实现模式和最佳实践。从单一职责原则到Function Calling、ReAct、MCP等实现模式，深入讲解如何构建生产级的Agent技能体系。"
tags: ["AI","Agent","Skills","LLM","MCP"]
category: "人工智能"
type: note
draft: false
cover: "/image/covers/agent-skills-comprehensive-guide.svg"
featured: true
---
## 前言

在AI Agent开发的浪潮中，我们常常被各种炫酷的Demo所吸引：能自动编写代码的Agent、能规划旅行的Agent、能分析数据的Agent……但当我们真正着手构建一个生产级的Agent时，却发现远比想象中复杂。一个真正有用的Agent，不仅需要强大的大语言模型作为"大脑"，更需要一套完整的"技能体系"（Skills）作为"手脚"。2025年，LangGraph 1.0 正式发布，MCP协议成为标准，Agent框架有了重大演进。本文将系统性地探讨Agent Skills的设计哲学、实现模式和最佳实践。

## 什么是Agent Skills？

### 核心概念

**Agent Skills**是指赋予AI Agent与外部世界交互的能力单元。如果说大语言模型提供了推理和理解能力，那么Skills就是Agent的"执行器"——它让Agent能够：

- **感知世界**：读取文件、查询数据库、调用API获取实时信息
- **改变世界**：创建文件、发送邮件、执行系统命令、操作数据库
- **与人交互**：生成图表、播放音频、展示UI组件

### 为什么需要Skills？

纯粹的LLM只能进行文本生成，它无法：
- 获取当前时间（训练数据是静态的）
- 查询数据库中的最新数据
- 执行计算（虽然能推理，但精确计算能力有限）
- 调用第三方API（如天气查询、股票行情）

**Skills就是弥补这些能力缺口的桥梁。**

## Agent Skills的设计原则

### 1. 单一职责原则（Single Responsibility）

每个Skill应该只做一件事，并把它做好。

**❌ 不好的设计：**
```python
class DataSkill:
    def execute(self, action, params):
        if action == "query_database":
            return self.query_db(params)
        elif action == "send_email":
            return self.send_email(params)
        elif action == "generate_chart":
            return self.generate_chart(params)
```

**✅ 好的设计：**
```python
class DatabaseQuerySkill:
    """专注于数据库查询"""
    def execute(self, query: str) -> List[Dict]:
        return self.query_db(query)

class EmailSkill:
    """专注于邮件发送"""
    def execute(self, to: str, subject: str, body: str) -> bool:
        return self.send_email(to, subject, body)

class ChartGenerationSkill:
    """专注于图表生成"""
    def execute(self, data: List, chart_type: str) -> str:
        return self.generate_chart(data, chart_type)
```

### 2. 明确的输入输出契约（Clear Interface）

每个Skill必须清晰地定义：
- **输入参数**：类型、是否必填、默认值、取值范围
- **输出格式**：返回值类型、错误处理方式
- **副作用**：是否会修改外部状态

**示例：使用Pydantic定义Skill接口**
```python
from pydantic import BaseModel, Field
from typing import Optional, List

class WeatherQueryInput(BaseModel):
    """天气查询技能的输入参数"""
    city: str = Field(..., description="城市名称，如'北京'、'上海'")
    date: Optional[str] = Field(None, description="查询日期，格式YYYY-MM-DD，默认为今天")
    
class WeatherQueryOutput(BaseModel):
    """天气查询技能的输出结果"""
    temperature: float = Field(..., description="温度（摄氏度）")
    weather: str = Field(..., description="天气状况，如'晴'、'多云'")
    humidity: int = Field(..., description="湿度百分比")
    
class WeatherQuerySkill:
    name = "weather_query"
    description = "查询指定城市的天气信息"
    
    def execute(self, input: WeatherQueryInput) -> WeatherQueryOutput:
        # 实现逻辑
        pass
```

### 3. 幂等性与安全性（Idempotency & Safety）

**只读Skills（Safe Skills）**：
- 不修改任何外部状态
- 可以被多次调用而不产生副作用
- 例如：查询数据库、读取文件、调用GET API

**写入Skills（Unsafe Skills）**：
- 会修改外部状态
- 需要额外的权限控制和确认机制
- 例如：删除文件、发送邮件、执行数据库UPDATE

**最佳实践：**
```python
class BaseSkill:
    is_safe: bool = True  # 默认为只读技能
    requires_confirmation: bool = False  # 是否需要用户确认
    
class FileDeleteSkill(BaseSkill):
    is_safe = False
    requires_confirmation = True  # 删除文件前需要用户确认
    
    def execute(self, file_path: str) -> bool:
        if self.requires_confirmation and not self.get_user_confirmation():
            return False
        return self.delete_file(file_path)
```

## Agent Skills的实现模式

### 模式1：Function Calling（函数调用） - 2025进化版

这是OpenAI、Anthropic等主流LLM提供商推荐的标准模式。2025年有了重大更新：

```python
# 1. 定义Skill的JSON Schema (OpenAI GPT-5.2格式)
tools = [
    {
        "type": "function",
        "function": {
            "name": "get_current_weather",
            "description": "获取指定城市的当前天气",
            "parameters": {
                "type": "object",
                "properties": {
                    "location": {
                        "type": "string",
                        "description": "城市名称，如'北京'、'上海'"
                    },
                    "unit": {
                        "type": "string",
                        "enum": ["celsius", "fahrenheit"],
                        "description": "温度单位"
                    }
                },
                "required": ["location"]
            }
        }
    },
    # GPT-5内置工具
    {
        "type": "web_search"
    },
    {
        "type": "code_interpreter"
    }
]

# 2. 调用LLM (支持o系列推理模型)
response = await openai.chat.completions.create(
    model="o3",  # 推理专用模型，会先"思考"再行动
    messages=[{"role": "user", "content": "北京今天天气怎么样？分析一下是否适合户外运动"}],
    tools=tools,
    tool_choice="auto"
)

# o3 会自主决定使用哪些工具、思考多长时间
```

### 模式2：ReAct（Reasoning + Acting） - 2025增强版

ReAct模式在2025年有了重大演进，特别是Plan-and-Execute模式：

```python
# Plan-and-Execute 模式 (2025标准)
class PlanAndExecuteAgent:
    async def execute(self, task: str):
        # 1. 规划器制定计划
        plan = await self.planner_agent.plan(task)
        
        # 2. 执行器按步骤执行
        results = []
        for step in plan.steps:
            result = await self.executor_agent.execute(step)
            results.append(result)
            
            # 3. 评估器检查
            if not self.evaluator_agent.evaluate(result):
                # 重新规划或调整
                plan = await self.planner_agent.adjust(plan, result)
        
        return results

# 相比传统ReAct的优势：
# - 更好的成本效率
# - 更低的延迟
# - 更可靠的执行
```

## 2025年Agent框架演进

### LangGraph 1.0 生产级实践

```python
from langgraph.graph import StateGraph, END
from typing import TypedDict, List

# 状态定义
class AgentState(TypedDict):
    messages: List[str]
    task: str
    result: str
    errors: List[str]

# 节点函数
def planner(state: AgentState) -> AgentState:
    task = state["task"]
    plan = llm.generate(f"为{task}制定计划")
    return {"messages": [...state["messages"], f"计划: {plan}"]}

def executor(state: AgentState) -> AgentState:
    # 执行计划
    return {"result": "执行结果"}

def evaluator(state: AgentState) -> AgentState:
    # 评估结果
    if state["result"] meets_requirements:
        return {"messages": [...state["messages"], "评估: 通过"]}
    return {"messages": [...state["messages"], "评估: 需要重试"]}

# 构建图
workflow = StateGraph(AgentState)
workflow.add_node("planner", planner)
workflow.add_node("executor", executor)
workflow.add_node("evaluator", evaluator)

workflow.set_entry_point("planner")
workflow.add_edge("planner", "executor")
workflow.add_edge("executor", "evaluator")
workflow.add_conditional_edges(
    "evaluator",
    lambda state: "end" if is_success(state) else "executor"
)

app = workflow.compile()
```

### MCP (Model Context Protocol) 标准

MCP 已成为2025年AI Agent工具调用的标准协议：

```python
from mcp.server import Server
from mcp.server.stdio import stdio_server
from mcp.types import Tool, TextContent

server = Server("agent-skills")

@server.list_tools()
async def list_tools() -> List[Tool]:
    return [
        Tool(
            name="search_database",
            description="在数据库中搜索信息",
            inputSchema={
                "type": "object",
                "properties": {
                    "query": {"type": "string", "description": "搜索查询"}
                },
                "required": ["query"]
            }
        ),
        Tool(
            name="call_api",
            description="调用外部API",
            inputSchema={
                "type": "object",
                "properties": {
                    "url": {"type": "string"},
                    "method": {"type": "string", "enum": ["GET", "POST"]}
                },
                "required": ["url"]
            }
        )
    ]

@server.call_tool()
async def call_tool(name: str, arguments: dict) -> List[TextContent]:
    if name == "search_database":
        results = await db.search(arguments["query"])
        return [TextContent(type="text", content=str(results))]
    # ...
```

### 多Agent编排模式 (2025)

```python
# 计划-执行模式 (Plan-and-Execute)
async def plan_and_execute(task: str):
    # 1. 规划器生成计划
    plan = await planner_agent.execute(f"为'{task}'制定详细计划")
    
    # 2. 执行器按步骤执行
    results = []
    for step in plan.steps:
        result = await executor_agent.execute(step)
        results.append(result)
        
        # 3. 评估器检查结果
        if not evaluator_agent.evaluate(result):
            # 重新规划或调整
            plan = await planner_agent.adjust(plan, result)
    
    return results

# 层级化Agent架构
class SupervisorAgent:
    async def route_task(self, task: str) -> Agent:
        # 根据任务类型路由到专业Agent
        if "代码" in task:
            return coding_agent
        elif "分析" in task:
            return analysis_agent
        elif "搜索" in task:
            return research_agent
```

## 构建生产级Skills的最佳实践

### 1. 错误处理与重试机制

```python
from tenacity import retry, stop_after_attempt, wait_exponential

class RobustSkill:
    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=10)
    )
    def execute_with_retry(self, *args, **kwargs):
        try:
            return self.execute(*args, **kwargs)
        except NetworkError as e:
            # 网络错误可以重试
            raise
        except ValidationError as e:
            # 参数错误不应重试
            raise Exception(f"参数验证失败：{e}")
        except Exception as e:
            # 记录未知错误
            logger.error(f"Skill执行失败：{e}")
            raise
```

### 2. 权限控制与审计日志

```python
class SecureSkill:
    required_permissions = ["database:read", "database:write"]
    
    def execute(self, user_id: str, *args, **kwargs):
        # 1. 权限检查
        if not self.check_permissions(user_id, self.required_permissions):
            raise PermissionError("用户无权限执行此操作")
        
        # 2. 记录审计日志
        audit_log = {
            "user_id": user_id,
            "skill_name": self.__class__.__name__,
            "timestamp": datetime.now(),
            "parameters": kwargs
        }
        
        try:
            # 3. 执行操作
            result = self._do_execute(*args, **kwargs)
            audit_log["status"] = "success"
            audit_log["result"] = result
            return result
        except Exception as e:
            audit_log["status"] = "failed"
            audit_log["error"] = str(e)
            raise
        finally:
            # 4. 保存日志
            self.save_audit_log(audit_log)
```

### 3. 性能监控与限流

```python
from functools import wraps
import time

class MonitoredSkill:
    def __init__(self):
        self.call_count = 0
        self.total_duration = 0
        
    def with_monitoring(self, func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            start_time = time.time()
            try:
                result = func(*args, **kwargs)
                return result
            finally:
                duration = time.time() - start_time
                self.call_count += 1
                self.total_duration += duration
                
                # 发送监控指标
                metrics.record({
                    "skill_name": self.__class__.__name__,
                    "duration": duration,
                    "success": True
                })
        return wrapper
    
    @with_monitoring
    def execute(self, *args, **kwargs):
        # 实际执行逻辑
        pass
```

### 4. 测试驱动开发

```python
import pytest
from unittest.mock import Mock, patch

class TestWeatherQuerySkill:
    def test_successful_query(self):
        """测试正常查询场景"""
        skill = WeatherQuerySkill()
        input_data = WeatherQueryInput(city="北京")
        
        with patch('weather_api.get_weather') as mock_api:
            mock_api.return_value = {"temp": 25, "weather": "晴"}
            result = skill.execute(input_data)
            
        assert result.temperature == 25
        assert result.weather == "晴"
    
    def test_invalid_city(self):
        """测试无效城市名"""
        skill = WeatherQuerySkill()
        input_data = WeatherQueryInput(city="不存在的城市")
        
        with pytest.raises(ValidationError):
            skill.execute(input_data)
    
    def test_api_timeout(self):
        """测试API超时场景"""
        skill = WeatherQuerySkill()
        input_data = WeatherQueryInput(city="北京")
        
        with patch('weather_api.get_weather', side_effect=TimeoutError):
            with pytest.raises(TimeoutError):
                skill.execute(input_data)
```

## 实战案例：构建一个文档分析Agent

让我们通过一个完整的案例，展示如何为文档分析Agent设计Skills体系。

### 需求分析

用户需要一个能够：
1. 读取多种格式文档（PDF、Word、Markdown）
2. 提取关键信息（摘要、关键词、实体）
3. 回答关于文档的问题
4. 生成分析报告

### Skills设计

```python
# 1. 文档读取Skill
class DocumentReaderSkill:
    name = "read_document"
    description = "读取并解析文档内容，支持PDF、DOCX、MD格式"
    is_safe = True
    
    def execute(self, file_path: str) -> str:
        """返回文档的纯文本内容"""
        ext = Path(file_path).suffix.lower()
        if ext == '.pdf':
            return self.read_pdf(file_path)
        elif ext == '.docx':
            return self.read_docx(file_path)
        elif ext == '.md':
            return self.read_markdown(file_path)
        else:
            raise ValueError(f"不支持的文件格式：{ext}")

# 2. 信息提取Skill
class InformationExtractionSkill:
    name = "extract_information"
    description = "从文本中提取关键信息，如人名、地名、组织名、日期等"
    is_safe = True
    
    def execute(self, text: str, entity_types: List[str]) -> Dict[str, List[str]]:
        """使用NER模型提取实体"""
        nlp = spacy.load("zh_core_web_sm")
        doc = nlp(text)
        
        entities = {}
        for ent in doc.ents:
            if ent.label_ in entity_types:
                entities.setdefault(ent.label_, []).append(ent.text)
        return entities

# 3. 语义搜索Skill
class SemanticSearchSkill:
    name = "semantic_search"
    description = "在文档中进行语义搜索，找到与问题最相关的段落"
    is_safe = True
    
    def __init__(self):
        self.embeddings = OpenAIEmbeddings()
        self.vector_store = None
    
    def index_document(self, text: str):
        """为文档建立向量索引"""
        chunks = self.split_text(text)
        self.vector_store = FAISS.from_texts(chunks, self.embeddings)
    
    def execute(self, query: str, top_k: int = 3) -> List[str]:
        """返回最相关的文档片段"""
        if not self.vector_store:
            raise ValueError("请先调用index_document建立索引")
        docs = self.vector_store.similarity_search(query, k=top_k)
        return [doc.page_content for doc in docs]

# 4. 报告生成Skill
class ReportGenerationSkill:
    name = "generate_report"
    description = "基于分析结果生成结构化的Markdown报告"
    is_safe = True
    
    def execute(self, analysis_data: Dict) -> str:
        """生成Markdown格式的分析报告"""
        report = f"""# 文档分析报告

## 基本信息
- 文档名称：{analysis_data['filename']}
- 分析时间：{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
- 文档字数：{analysis_data['word_count']}

## 关键信息提取
"""
        for entity_type, entities in analysis_data['entities'].items():
            report += f"\n### {entity_type}\n"
            for entity in entities:
                report += f"- {entity}\n"
        
        report += f"\n## 内容摘要\n{analysis_data['summary']}\n"
        
        return report
```

### Agent编排

```python
class DocumentAnalysisAgent:
    def __init__(self):
        self.skills = {
            "read_document": DocumentReaderSkill(),
            "extract_information": InformationExtractionSkill(),
            "semantic_search": SemanticSearchSkill(),
            "generate_report": ReportGenerationSkill()
        }
        self.llm = ChatOpenAI(model="gpt-4")
    
    async def analyze_document(self, file_path: str, user_query: str):
        # 1. 读取文档
        content = self.skills["read_document"].execute(file_path)
        
        # 2. 建立语义索引
        self.skills["semantic_search"].index_document(content)
        
        # 3. 提取关键信息
        entities = self.skills["extract_information"].execute(
            content, 
            entity_types=["PERSON", "ORG", "GPE", "DATE"]
        )
        
        # 4. 回答用户问题
        relevant_chunks = self.skills["semantic_search"].execute(user_query)
        context = "\n\n".join(relevant_chunks)
        
        answer = await self.llm.ainvoke([
            {"role": "system", "content": "你是一个文档分析助手"},
            {"role": "user", "content": f"基于以下内容回答问题：\n\n{context}\n\n问题：{user_query}"}
        ])
        
        # 5. 生成报告
        report = self.skills["generate_report"].execute({
            "filename": Path(file_path).name,
            "word_count": len(content),
            "entities": entities,
            "summary": answer.content
        })
        
        return {
            "answer": answer.content,
            "report": report
        }
```

## 结论

Agent Skills是连接AI"大脑"与现实世界的桥梁。2025年，随着LangGraph 1.0的发布和MCP协议的标准化，Agent开发进入了生产化阶段。一个设计良好的Skills体系应该具备：

1. **清晰的职责边界**：每个Skill专注于一个特定任务
2. **标准化的接口**：明确的输入输出契约，便于LLM理解和调用
3. **健壮的错误处理**：优雅地处理异常情况，提供有意义的错误信息
4. **完善的安全机制**：权限控制、审计日志、操作确认
5. **可观测性**：监控、日志、性能指标
6. **2025年新标准**：使用LangGraph实现状态持久化，遵循MCP协议进行工具交互

### 2025年Agent技术栈推荐

| 组件 | 推荐选择 | 备注 |
|------|---------|------|
| **Agent框架** | LangGraph 1.0 | 生产级状态管理 |
| **工具协议** | MCP | 标准化工具交互 |
| **推理模型** | OpenAI o3 | 自主思考和行动 |
| **对话模型** | Claude 4.5 / GPT-5 | 长上下文、多模态 |
| **开源模型** | DeepSeek-R1 | 推理能力强 |

随着MCP等标准化协议的推广，Agent Skills的开发将变得更加规范和高效。LangGraph 1.0提供了生产级的状态管理和工作流控制能力，让复杂Agent系统的构建变得可行。

但无论技术如何演进，核心原则始终不变：**让Agent能够安全、可靠、高效地与世界交互**。这是构建真正有用的AI Agent的基石。

## 参考资源

- [LangGraph 1.0 官方文档](https://python.langchain.com/docs/langgraph)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [OpenAI o3 发布](https://openai.com/index/introducing-o3-and-o4-mini/)
- [GPT-5.2 文档](https://platform.openai.com/docs/models/gpt-5.2)
- [Claude Computer Use](https://www.anthropic.com/news/3-5-models-and-computer-use)
- [DeepSeek-R1 GitHub](https://github.com/deepseek-ai/DeepSeek-R1)
- [OpenAI Agents SDK](https://github.com/openai/openai-agents-python)
- [AutoGen v0.4](https://microsoft.github.io/autogen/)
