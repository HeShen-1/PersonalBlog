---
title: "Function Calling 进化论：从工具调用到智能代理的完整演进"
date: 2025-01-22
description: "Function Calling（函数调用/工具使用）是现代 AI Agent 的核心能力之一。深入解析 function calling 的技术演进、主流框架的实现差异，以及如何构建生产级的工具调用系统。"
tags: ["AI","Function Calling","Agent","OpenAI","Tools"]
category: "人工智能"
type: note
draft: false
cover: "/image/covers/function-calling-evolution.svg"
---
## 前言

Function Calling（函数调用/工具使用）是现代 AI Agent 的核心能力之一。从 2023 年 OpenAI 首次引入 function calling 至今，这项技术经历了巨大的演进——从简单的函数调用，到并行工具调用，到结构化输出，到如今的多步推理代理。

本文将深入解析 function calling 的技术演进、主流框架的实现差异，以及如何构建生产级的工具调用系统。

## 第一代：基础函数调用

### OpenAI Function Calling (2023)

```python
# 基础函数定义
tools = [
    {
        "type": "function",
        "function": {
            "name": "get_weather",
            "description": "获取指定城市的天气信息",
            "parameters": {
                "type": "object",
                "properties": {
                    "location": {
                        "type": "string",
                        "description": "城市名称，如'北京'"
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
    }
]

# 调用
response = client.chat.completions.create(
    model="gpt-3.5-turbo-0613",
    messages=[{"role": "user", "content": "北京天气怎么样？"}],
    tools=tools
)

# 解析工具调用
tool_calls = response.choices[0].message.tool_calls
if tool_calls:
    for call in tool_calls:
        function_name = call.function.name
        arguments = json.loads(call.function.arguments)
        print(f"调用函数: {function_name}")
        print(f"参数: {arguments}")
```

### 核心限制

1. **单次调用**：一次只能调用一个函数
2. **阻塞执行**：必须等待函数返回后才能继续
3. **简单参数**：不支持复杂嵌套结构
4. **无状态**：每次调用独立

## 第二代：并行工具调用

### OpenAI Parallel Function Calls (2023年末)

```python
# 并行调用多个工具
tools = [
    {
        "type": "function",
        "function": {
            "name": "get_weather",
            "parameters": {"type": "object", "properties": {"city": {"type": "string"}}}
    },
    {
        "type": "function", 
        "function": {
            "name": "get_time",
            "parameters": {"type": "object", "properties": {"timezone": {"type": "string"}}}
    },
    {
        "type": "function",
        "function": {
            "name": "search_web",
            "parameters": {"type": "object", "properties": {"query": {"type": "string"}}}
    }
]

response = client.chat.completions.create(
    model="gpt-4-0613",
    messages=[{"role": "user", "content": "北京天气？现在几点了？顺便搜一下今天新闻"}],
    tools=tools
)

# 一次返回多个工具调用
for tool_call in response.choices[0].message.tool_calls:
    # 并行执行所有工具调用
    results = execute_tools_parallel(tool_calls)
```

### 演进要点

| 特性 | 第一代 | 第二代 |
|------|--------|--------|
| 并发执行 | ❌ | ✅ |
| tool_choice | auto/none | auto/none/required |
| 响应格式 | function_call | tool_calls (数组) |
| 错误处理 | 手动 | 可重试 |

## 第三代：结构化输出

### Pydantic 模型集成

```python
from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum

class WeatherUnit(str, Enum):
    celsius = "celsius"
    fahrenheit = "fahrenheit"

class WeatherResponse(BaseModel):
    """天气查询响应"""
    location: str = Field(..., description="城市名称")
    temperature: float = Field(..., description="温度")
    humidity: int = Field(..., ge=0, le=100, description="湿度百分比")
    condition: str = Field(..., description="天气状况")
    unit: WeatherUnit = Field(default=WeatherUnit.celsius)
    forecast: Optional[List[Dict]] = Field(default=None, description="预报列表")

# 使用 OpenAI 的 Pydantic 支持
from openai import OpenAI

client = OpenAI()

# 自动生成函数定义
tools = [client.with_structured_output(WeatherResponse)]

response = client.chat.completions.create(
    model="gpt-4o-2024-08-06",
    messages=[{"role": "user", "content": "北京天气怎么样？"}],
    tools=tools
)

# 直接获取 Pydantic 对象
weather: WeatherResponse = response.choices[0].message.parsed
print(f"{weather.location}: {weather.temperature}°{weather.unit.value}")
print(f"状况: {weather.condition}")
```

### 结构化输出的优势

1. **类型安全**：编译时类型检查
2. **自动验证**：Pydantic 验证
3. **IDE 支持**：代码补全和错误检查
4. **文档生成**：从模型自动生成文档

## 第四代：工具选择策略与 ReAct 模式

### Tool Choice 控制

```python
from enum import Enum

class ToolChoiceMode(str, Enum):
    AUTO = "auto"      # 模型自行决定
    NONE = "none"       # 不使用工具
    REQUIRED = "required"  # 必须使用工具
    SPECIFIC = "specific"  # 指定特定工具

# 使用示例
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "分析这段代码"}],
    tools=tools,
    tool_choice=ToolChoiceMode.REQUIRED  # 强制使用工具
)
```

### ReAct 模式实现

```python
from typing import List, Dict, Optional
import json

class ReActAgent:
    """
    ReAct (Reasoning + Acting) 代理
    
    思考-行动-观察循环：
    1. Thought: 分析当前情况
    2. Action: 决定执行什么动作
    3. Observation: 观察动作结果
    4. 重复直到完成任务
    """
    
    def __init__(self, llm, tools: Dict[str, callable]):
        self.llm = llm
        self.tools = tools
        self.max_iterations = 10
    
    async def run(self, task: str) -> str:
        """执行任务"""
        context = []
        
        prompt = f"""你是一个智能助手。请按照以下格式思考和行动：

任务: {task}

请按以下格式回复：
Thought: [你的分析]
Action: [工具名称]|[参数JSON]
Observation: [执行结果]（首次为空）

如果任务完成，请回复：
Thought: [总结分析]
Action: Done|{{}}
"""
        
        for i in range(self.max_iterations):
            # 生成思考和行动
            response = await self.llm.generate(prompt)
            
            # 解析响应
            thought, action, _ = self._parse_response(response)
            context.append(f"Thought: {thought}")
            
            if action["name"] == "Done":
                return thought
            
            # 执行工具调用
            if action["name"] in self.tools:
                result = await self.tools[action["name"]](**action.get("params", {}))
                context.append(f"Action: {action['name']}|{json.dumps(action.get('params', {}))}")
                context.append(f"Observation: {result}")
                
                # 更新 prompt
                prompt = f"""{prompt}
{context[-3]}
{context[-2]}
{context[-1]}
"""
            else:
                return f"错误：未知工具 {action['name']}"
        
        return "任务未完成：达到最大迭代次数"
    
    def _parse_response(self, response: str) -> tuple:
        """解析响应"""
        lines = response.strip().split("\n")
        thought = ""
        action = {"name": "", "params": {}}
        observation = ""
        
        for line in lines:
            if line.startswith("Thought:"):
                thought = line.replace("Thought:", "").strip()
            elif line.startswith("Action:"):
                parts = line.replace("Action:", "").split("|", 1)
                if len(parts) == 2:
                    action = {
                        "name": parts[0].strip(),
                        "params": json.loads(parts[1]) if parts[1].strip() else {}
                    }
            elif line.startswith("Observation:"):
                observation = line.replace("Observation:", "").strip()
        
        return thought, action, observation
```

## 第五代：多代理协作与 MCP 协议

### Anthropic Computer Use

```python
# Computer Use 工具定义
computer_use_tool = {
    "name": "computer",
    "description": "在计算机上执行操作",
    "input_schema": {
        "type": "object",
        "properties": {
            "action": {
                "type": "string",
                "enum": ["screenshot", "click", "type", "scroll", "key"],
                "description": "要执行的操作"
            },
            "coordinate": {
                "type": "array",
                "items": {"type": "integer"},
                "description": "屏幕坐标 [x, y]"
            },
            "text": {"type": "string", "description": "输入文本"}
        },
        "required": ["action"]
    }
}

# 使用示例
response = await client.messages.create(
    model="claude-sonnet-4-20250514",
    messages=[{
        "role": "user", 
        "content": "打开浏览器访问 example.com"
    }],
    tools=[computer_use_tool]
)
```

### MCP 协议集成

```python
from mcp import ClientSession, StdioServerParameters

class MCPToolAdapter:
    """MCP 工具适配器"""
    
    def __init__(self, server_command: str, server_args: list):
        self.server_params = StdioServerParameters(
            command=server_command,
            args=server_args
        )
        self.session = None
    
    async def connect(self):
        """连接到 MCP Server"""
        async with stdio_client(self.server_params) as (read, write):
            async with ClientSession(read, write) as session:
                await session.initialize()
                self.session = session
                
                # 获取可用工具
                tools = await session.list_tools()
                return self._convert_to_openai_format(tools)
    
    def _convert_to_openai_format(self, mcp_tools) -> List[Dict]:
        """转换为 OpenAI 格式"""
        return [
            {
                "type": "function",
                "function": {
                    "name": tool.name,
                    "description": tool.description,
                    "parameters": tool.inputSchema
                }
            }
            for tool in mcp_tools
        ]
    
    async def call_tool(self, name: str, arguments: dict):
        """调用 MCP 工具"""
        result = await self.session.call_tool(name, arguments)
        return result.content[0].text if result.content else ""
```

## 主流框架对比

### 功能对比表

| 特性 | OpenAI | Anthropic | Google | LangChain |
|------|--------|-----------|--------|-----------|
| **基础调用** | ✅ | ✅ | ✅ | ✅ |
| **并行调用** | ✅ | ✅ | ✅ | ✅ |
| **结构化输出** | ✅ Pydantic | ✅ JSON Mode | ✅ | ✅ |
| **ReAct 模式** | ⚠️ 手动 | ⚠️ 手动 | ⚠️ 手动 | ✅ Agent |
| **Computer Use** | ❌ | ✅ | ❌ | ❌ |
| **MCP 协议** | ❌ | ✅ | ❌ | ✅ |
| **工具选择控制** | ✅ | ✅ | ✅ | ✅ |
| **流式工具调用** | ✅ | ✅ | ❌ | ✅ |

### 代码示例对比

```python
# OpenAI
response = client.chat.completions.create(
    model="gpt-4o",
    messages=messages,
    tools=tools,
    tool_choice="auto"
)

# Anthropic
response = await client.messages.create(
    model="claude-sonnet-4-20250514",
    messages=messages,
    tools=tools,
    tool_choice="auto"
)

# Google
response = model.generate_content(
    contents=messages,
    tools=tools,
    tool_config={"selection_config": {"mode": "AUTO"})
```

## 生产级工具调用系统设计

### 工具注册与发现

```python
from typing import Dict, List, Callable, Any
from dataclasses import dataclass
from datetime import datetime
import inspect

@dataclass
class ToolDefinition:
    """工具定义"""
    name: str
    description: str
    parameters: Dict
    handler: Callable
    version: str = "1.0.0"
    metadata: Dict = None

class ToolRegistry:
    """工具注册表"""
    
    def __init__(self):
        self._tools: Dict[str, ToolDefinition] = {}
        self._categories: Dict[str, List[str]] = {}
    
    def register(
        self,
        name: str = None,
        category: str = "default",
        description: str = ""
    ):
        """装饰器注册工具"""
        def decorator(func: Callable):
            tool_name = name or func.__name__
            
            # 从函数签名生成参数定义
            params = self._generate_params_from_signature(func)
            
            tool_def = ToolDefinition(
                name=tool_name,
                description=description or func.__doc__ or "",
                parameters=params,
                handler=func
            )
            
            self._tools[tool_name] = tool_def
            
            if category not in self._categories:
                self._categories[category] = []
            self._categories[category].append(tool_name)
            
            return func
        return decorator
    
    def get_tool(self, name: str) -> ToolDefinition:
        """获取工具定义"""
        return self._tools.get(name)
    
    def list_tools(self, category: str = None) -> List[ToolDefinition]:
        """列出工具"""
        if category:
            return [self._tools[name] for name in self._categories.get(category, [])]
        return list(self._tools.values())
    
    def _generate_params_from_signature(self, func: Callable) -> Dict:
        """从函数签名生成参数定义"""
        sig = inspect.signature(func)
        params = {
            "type": "object",
            "properties": {},
            "required": []
        }
        
        for name, param in sig.parameters.items():
            if param.annotation in [inspect.Parameter.empty, "return"]:
                param_type = "string"
            elif param.annotation == int:
                param_type = "integer"
            elif param.annotation == float:
                param_type = "number"
            elif param.annotation == bool:
                param_type = "boolean"
            else:
                param_type = "string"
            
            params["properties"][name] = {
                "type": param_type,
                "description": f"参数 {name}"
            }
            
            if param.default == inspect.Parameter.empty:
                params["required"].append(name)
        
        return params

# 使用示例
registry = ToolRegistry()

@registry.register(name="get_weather", category="utilities", 
                   description="获取指定城市的天气信息")
async def get_weather(city: str, unit: str = "celsius"):
    """获取天气信息"""
    # 实现逻辑
    return {"temperature": 25, "condition": "晴"}

@registry.register(name="search_web", category="search",
                   description="搜索网络信息")
async def search_web(query: str, max_results: int = 5):
    """网络搜索"""
    # 实现逻辑
    return [{"title": "Result 1", "url": "..."}]
```

### 工具执行引擎

```python
import asyncio
from typing import Dict, Any, List
from dataclasses import dataclass
from enum import Enum
from datetime import datetime

class ExecutionStatus(Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"

@dataclass
class ExecutionRecord:
    """执行记录"""
    tool_name: str
    parameters: Dict[str, Any]
    status: ExecutionStatus
    result: Any = None
    error: str = None
    start_time: datetime = None
    end_time: datetime = None
    duration_ms: float = 0.0

class ToolExecutor:
    """工具执行引擎"""
    
    def __init__(self, registry: ToolRegistry):
        self.registry = registry
        self.execution_history: List[ExecutionRecord] = []
        self.semaphore = asyncio.Semaphore(10)  # 并发限制
    
    async def execute(
        self,
        tool_name: str,
        parameters: Dict[str, Any],
        timeout: float = 30.0
    ) -> ExecutionRecord:
        """执行工具调用"""
        tool = self.registry.get_tool(tool_name)
        if not tool:
            return ExecutionRecord(
                tool_name=tool_name,
                parameters=parameters,
                status=ExecutionStatus.FAILED,
                error=f"工具不存在: {tool_name}"
            )
        
        record = ExecutionRecord(
            tool_name=tool_name,
            parameters=parameters,
            status=ExecutionStatus.RUNNING,
            start_time=datetime.now()
        )
        
        async with self.semaphore:
            try:
                # 执行工具（支持异步和同步函数）
                if asyncio.iscoroutinefunction(tool.handler):
                    result = await asyncio.wait_for(
                        tool.handler(**parameters),
                        timeout=timeout
                    )
                else:
                    result = await asyncio.to_thread(
                        tool.handler, **parameters
                    )
                
                record.status = ExecutionStatus.COMPLETED
                record.result = result
                
            except asyncio.TimeoutError:
                record.status = ExecutionStatus.FAILED
                record.error = f"执行超时: {timeout}s"
            except Exception as e:
                record.status = ExecutionStatus.FAILED
                record.error = str(e)
            finally:
                record.end_time = datetime.now()
                record.duration_ms = (
                    record.end_time - record.start_time
                ).total_seconds() * 1000
        
        self.execution_history.append(record)
        return record
    
    async def execute_parallel(
        self,
        calls: List[Dict[str, Any]],
        timeout: float = 60.0
    ) -> List[ExecutionRecord]:
        """并行执行多个调用"""
        tasks = [
            self.execute(
                tool_name=call["name"],
                parameters=call.get("parameters", {}),
                timeout=timeout
            )
            for call in calls
        ]
        
        return await asyncio.gather(*tasks)
    
    def get_execution_stats(self) -> Dict:
        """获取执行统计"""
        if not self.execution_history:
            return {}
        
        completed = [r for r in self.execution_history if r.status == ExecutionStatus.COMPLETED]
        failed = [r for r in self.execution_history if r.status == ExecutionStatus.FAILED]
        
        return {
            "total": len(self.execution_history),
            "completed": len(completed),
            "failed": len(failed),
            "success_rate": len(completed) / len(self.execution_history),
            "avg_duration_ms": sum(r.duration_ms for r in completed) / len(completed) if completed else 0,
            "total_duration_ms": sum(r.duration_ms for r in self.execution_history)
        }
```

### 错误处理与重试

```python
import asyncio
from typing import Callable, Any
from enum import Enum

class RetryStrategy:
    """重试策略"""
    
    def __init__(
        self,
        max_retries: int = 3,
        initial_delay: float = 1.0,
        max_delay: float = 60.0,
        exponential_base: float = 2.0,
        retryable_errors: List[type] = None
    ):
        self.max_retries = max_retries
        self.initial_delay = initial_delay
        self.max_delay = max_delay
        self.exponential_base = exponential_base
        self.retryable_errors = retryable_errors or [Exception]
    
    async def execute_with_retry(
        self,
        func: Callable,
        *args,
        **kwargs
    ) -> Any:
        """带重试的执行"""
        last_exception = None
        
        for attempt in range(self.max_retries + 1):
            try:
                return await func(*args, **kwargs)
            except tuple(self.retryable_errors) as e:
                last_exception = e
                
                if attempt < self.max_retries:
                    delay = min(
                        self.initial_delay * (self.exponential_base ** attempt),
                        self.max_delay
                    )
                    await asyncio.sleep(delay)
                else:
                    raise last_exception
        
        raise last_exception

# 使用示例
retry_strategy = RetryStrategy(
    max_retries=3,
    initial_delay=1.0,
    max_delay=30.0,
    retryable_errors=[TimeoutError, ConnectionError]
)

result = await retry_strategy.execute_with_retry(
    unreliable_api_call,
    param1=value1
)
```

## 最佳实践总结

### 1. 工具设计原则

```
✅ 好工具设计
- 单一职责（一个工具做一件事）
- 清晰的输入输出
- 幂等性（可安全重试）
- 合理的超时设置

❌ 坏工具设计
- 过于复杂的函数
- 模糊的描述
- 有副作用的操作
- 无超时保护
```

### 2. 性能优化

| 优化点 | 策略 | 收益 |
|--------|------|------|
| **并发执行** | 使用 asyncio + semaphore | 吞吐量提升 5-10x |
| **缓存** | 缓存工具结果 | 延迟降低 70-90% |
| **批处理** | 合并多个调用 | API 成本降低 50% |
| **超时控制** | 设置合理超时 | 避免资源泄漏 |

### 3. 监控指标

```python
# 关键指标
METRICS = {
    "tool_call_count": "工具调用总数",
    "tool_call_duration": "调用延迟分布",
    "tool_error_rate": "错误率",
    "tool_timeout_count": "超时次数",
    "tool_cache_hit_rate": "缓存命中率",
    "tool_retry_count": "重试次数"
}
```

## 结论与展望

Function Calling 的演进代表了 AI Agent 能力的不断增强：

1. **从简单到复杂**：单调用 → 并行 → 结构化 → 多步推理
2. **从封闭到开放**：专有协议 → MCP 标准
3. **从单一到协作**：单工具 → 多代理 → 生态系统

**未来趋势**：
- MCP 协议成为事实标准
- 更强的自主推理能力
- 更丰富的工具生态
- 更好的安全性和可控性

## 参考资源

- [OpenAI Function Calling](https://platform.openai.com/docs/guides/function-calling)
- [Anthropic Tool Use](https://docs.anthropic.com/claudeaude/docs/build-with-claude-tool-use)
- [MCP Protocol](https://modelcontextprotocol.io/)
- [LangChain Tools](https://python.langchain.com/docs/modules/agents/tools/)
