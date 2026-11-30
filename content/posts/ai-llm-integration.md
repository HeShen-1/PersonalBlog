---
title: "AI 大模型集成实战：从 API 调用到智能应用开发"
date: 2025-07-02
description: "随着 AI 技术的快速发展，如何将大模型集成到实际应用中成为热门话题。本文分享大模型 API 集成的实践经验和应用开发技巧。"
tags: ["AI","大模型","API集成","人工智能"]
category: "人工智能"
type: note
draft: false
cover: "/image/covers/ai-llm-integration.svg"
featured: true
---
## AI 大模型时代来临

2023-2025年是 AI 大模型爆发的一年，从 ChatGPT 到 GPT-5，从 Claude 2 到 Claude 4，各种强大的大语言模型层出不穷。OpenAI 在 2025年8月发布了 GPT-5，Anthropic 也持续更新 Claude 系列模型。如何将这些强大的 AI 能力集成到我们的应用中，成为了每个开发者都需要掌握的技能。

## 主流大模型 API 对比

### OpenAI API (2024-2025)

OpenAI 提供了最成熟的商业化 API 服务：

| 模型 | 发布时间 | 上下文长度 | 特点 | 价格 |
|------|---------|-----------|------|------|
| **GPT-5.2** | 2025年12月 | 400K | 最新旗舰模型，专业工作流 | $1.75/$14 per M tokens |
| **GPT-5** | 2025年8月 | 400K | 最强推理能力，编码和Agent任务 | $10/$100 per M tokens |
| **GPT-5-mini** | 2025年 | 128K | 更小更快的变体 | $2/$2 per M tokens |
| **o3** | 2025年4月 | 200K | 推理专用模型，可自主使用工具 | 较高 |
| **o4-mini** | 2025年4月 | 200K | 轻量级推理模型 | 中等 |
| GPT-4o | 128K | 多模态支持 | $5/$15 per M tokens |
| GPT-4o-mini | 128K | 性价比高 | $0.15/$0.60 per M tokens |

**GPT-5.2 新特性 (2025年12月):**
```typescript
// reasoning_effort 参数控制推理深度
const completion = await openai.chat.completions.create({
  model: 'gpt-5.2-2025-12-11',
  messages: [{ role: 'user', content: 'Solve this complex problem' }],
  reasoning_effort: 'high', // 'none' | 'low' | 'medium' | 'high' | 'xhigh'
  verbosity: 'high',         // 控制输出详细程度
  tools: ['web_search', 'code_interpreter'], // 内置工具
  tool_choice: 'auto'
});

// o系列推理模型
const reasoning = await openai.chat.completions.create({
  model: 'o3',
  messages: [{ role: 'user', content: '分析市场趋势并给出建议' }],
  // o3会先"思考"再回答
});
```

**OpenAI o3/o4-mini 特性 (2025年4月):**
- 训练时"思考"更长时间
- 可自主代理式使用所有ChatGPT工具
- 支持网页浏览、多模态理解、图像生成
- 视觉分析能力

### Claude API (Anthropic) 2024-2025

| 模型 | 发布时间 | 上下文长度 | 特点 | 价格 |
|------|---------|-----------|------|------|
| **Claude Opus 4.5** | 2026年1月 | 200K | 最强智能，编码和工具使用 | $5/$25 per M tokens |
| **Claude Sonnet 4.5** | 2025年9月 | 200K | 平衡性能和成本 | $0.45/$2.25 per M tokens |
| **Claude Haiku 4.5** | 2025年10月 | 200K | 快速响应，简单任务 | $0.025/$0.125 per M tokens |
| Claude 3.5 Sonnet | 2024年6月 | 200K | 性价比优选 | $3/$15 per M tokens |

**Claude 4.x 关键特性:**

1. **计算机使用能力 (Computer Use)** - 2024年10月
```typescript
// Claude 可以像人类一样操作计算机
const response = await anthropic.messages.create({
  model: 'claude-sonnet-4-20250514',
  messages: [{ role: 'user', content: '打开浏览器并访问example.com' }],
  tools: [{
    type: 'computer_use',
    name: 'computer',
    parameters: {
      action: 'screenshot' | 'click' | 'type' | 'scroll'
    }
  }]
});
```

2. **Web Search API (2025年5月):**
```typescript
// Claude 可以搜索实时网络信息
const response = await anthropic.messages.create({
  model: 'claude-sonnet-4-20250514',
  messages: [{ role: 'user', content: '今天有什么新闻？' }],
  tools: [{
    type: 'web_search',
    name: 'web_search',
    description: '搜索网络信息'
  }]
});
```

3. **Files API:**
```typescript
// 上传文档一次，在多个对话中引用
const uploadedFile = await anthropic.files.upload({
  file: document.pdf,
  purpose: 'general-purpose'
});

// 在后续请求中引用
const response = await anthropic.messages.create({
  model: 'claude-opus-4-20250514',
  messages: [{
    role: 'user',
    content: [{
      type: 'document',
      source: { type: 'file', id: uploadedFile.id }
    }]
  }]
});
```

4. **扩展提示词缓存 (1小时TTL):**
```typescript
// 显著降低长上下文场景的成本
const response = await anthropic.messages.create({
  model: 'claude-opus-4-20250514',
  messages: [{ role: 'user', content: longPrompt }],
  cache_control: { type: 'ephemeral' } // 启用缓存
});
```

### DeepSeek 开源模型

DeepSeek 提供了一系列强大的开源模型：

| 模型 | 特点 | API |
|------|------|-----|
| **DeepSeek-V3** | 最新旗舰模型，API兼容OpenAI | `deepseek-chat` |
| **DeepSeek-R1** | 专注推理，类o系列 | `deepseek-reasoner` |

```typescript
// DeepSeek API (兼容OpenAI SDK)
import OpenAI from 'openai';

const deepseek = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: 'https://api.deepseek.com'
});

// 推理模式
const reasoner = await deepseek.chat.completions.create({
  model: 'deepseek-reasoner',
  messages: [{ role: 'user', content: '证明数学定理' }]
});

// 标准对话模式
const chat = await deepseek.chat.completions.create({
  model: 'deepseek-chat',
  messages: [{ role: 'user', content: '帮我写代码' }]
});
```

### 其他主流 API

- **Qwen 3 (阿里通义千问)**：中文表现优秀，多模态能力强，阿里云平台可用
- **文心一言 (百度)**：中文理解能力强，国内访问快
- **智谱 AI (GLM)**：开源友好，部署灵活

## API 调用实战

### 基础调用示例

```typescript
import OpenAI from 'openai';

/**
 * OpenAI 客户端配置
 */
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL,
});

/**
 * 基础对话调用
 */
async function chat(userMessage: string): Promise<string> {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: '你是一个专业的技术助手，擅长回答编程相关的问题。'
        },
        {
          role: 'user',
          content: userMessage
        }
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    return completion.choices[0].message.content || '';
  } catch (error) {
    console.error('API 调用失败:', error);
    throw new Error('AI 服务暂时不可用');
  }
}
```

### 流式响应

流式响应可以提升用户体验，让用户看到"打字"效果：

```typescript
/**
 * 流式对话调用
 */
async function* chatStream(userMessage: string): AsyncGenerator<string> {
  const stream = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [
      { role: 'user', content: userMessage }
    ],
    stream: true,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      yield content;
    }
  }
}
```

## Function Calling / Tool Use

Function Calling 允许模型调用外部函数。2025年，OpenAI 引入了 Responses API 替代 Assistants API：

```typescript
// 2025 推荐: 使用 Responses API
import OpenAI from 'openai';

const client = new OpenAI();

const response = await client.responses.create({
  model: 'gpt-5',
  input: 'What is the weather in Tokyo?',
  tools: [
    {
      type: 'web_search',
      name: 'web_search',
      description: 'Search for current weather'
    }
  ]
});

// MCP (Model Context Protocol) 集成
const mcpResponse = await client.responses.create({
  model: 'gpt-5',
  input: 'Add task to my todo list',
  tools: [{
    type: 'mcp',
    server_url: 'https://mcp-server.example.com',
    tools: ['add_task', 'list_tasks']
  }]
});
```

### 工具定义最佳实践

```typescript
const tools = [
  {
    type: 'function',
    function: {
      name: 'get_weather',
      description: '获取指定城市的天气信息',
      parameters: {
        type: 'object',
        properties: {
          city: {
            type: 'string',
            description: '城市名称，如：北京'
          },
          unit: {
            type: 'string',
            enum: ['celsius', 'fahrenheit'],
            description: '温度单位'
          }
        },
        required: ['city']
      }
    }
  }
];
```

## 上下文管理

合理管理对话历史，避免超出 token 限制：

```typescript
interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  tokens?: number;
}

/**
 * 对话上下文管理器
 */
class ConversationManager {
  private messages: ChatMessage[] = [];
  private maxTokens: number;
  private systemPrompt: string;

  constructor(systemPrompt: string, maxTokens: number = 4000) {
    this.systemPrompt = systemPrompt;
    this.maxTokens = maxTokens;
    this.messages.push({
      role: 'system',
      content: systemPrompt,
      tokens: this.estimateTokens(systemPrompt)
    });
  }

  /**
   * 添加消息到上下文
   */
  addMessage(role: 'user' | 'assistant', content: string) {
    const tokens = this.estimateTokens(content);
    this.messages.push({ role, content, tokens });
    this.trimMessages();
  }

  /**
   * 修剪消息以保持在 token 限制内
   */
  private trimMessages() {
    let totalTokens = this.messages.reduce(
      (sum, msg) => sum + (msg.tokens || 0), 
      0
    );

    // 保留系统提示词和最近的消息
    while (totalTokens > this.maxTokens && this.messages.length > 2) {
      const removed = this.messages.splice(1, 1)[0];
      totalTokens -= removed.tokens || 0;
    }
  }

  /**
   * 估算 token 数量
   */
  private estimateTokens(text: string): number {
    const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
    const otherChars = text.length - chineseChars;
    return Math.ceil(chineseChars / 1.5 + otherChars / 4);
  }
}
```

## 成本优化

### 2025年模型选择策略

1. **简单任务**：使用 GPT-4o-mini 或 Claude Haiku 4.5
2. **复杂推理**：使用 GPT-5 或 Claude Opus 4.5
3. **中文场景**：考虑 Qwen 3 或 DeepSeek
4. **代码生成**：使用 GPT-5 (74.9% on SWE-bench)
5. **工具调用**：使用 Claude Opus 4.5 (MCP 支持)

### Token 优化策略

```typescript
// 使用推理努力参数控制成本
async function smartChat(message: string, complexity: 'low' | 'medium' | 'high') {
  const effort = complexity === 'low' ? 'none' : 
                 complexity === 'medium' ? 'medium' : 'high';
  
  return openai.chat.completions.create({
    model: 'gpt-5',
    messages: [{ role: 'user', content: message }],
    reasoning_effort: effort
  });
}

// 上下文压缩 - 2025新模式
async function compressContext(messages: Message[]) {
  // 只保留最近 N 轮对话
  return messages.slice(-10);
}
```

### Prompt 优化

```typescript
// ❌ 不好的 Prompt
const badPrompt = `
请帮我写一个函数，这个函数要能够处理用户输入，然后返回结果。
要考虑各种情况，还要有错误处理，要写得专业一点。
`;

// ✅ 好的 Prompt (2025最佳实践)
const goodPrompt = `
编写一个 TypeScript 函数，要求：
1. 函数名：validateEmail
2. 参数：email: string
3. 返回值：{ valid: boolean, error?: string }
4. 功能：验证邮箱格式是否正确
5. 要求：包含错误处理和单元测试

请逐步思考(think step by step)，并提供完整的代码实现。
`;

// ✅ 使用 Few-shot 示例
const fewShotPrompt = `
任务：判断文本情感

示例：
输入："产品很好用，强烈推荐！" → 积极
输入："质量太差了，完全不推荐" → 消极

请判断以下文本的情感：
输入："${userText}" → 
`;
```
```

## 安全性考虑

### API Key 保护

> ⚠️ **重要**：永远不要在客户端代码中暴露 API Key！

- 使用环境变量存储 API Key
- 通过后端 API 代理所有 AI 请求
- 实现访问限流和用户认证

## 总结

AI 大模型的集成为我们的应用带来了无限可能：

- ✅ **选择合适的模型**：根据场景选择性价比最优的方案（GPT-5编码/Qwen中文/Claude工具调用）
- ✅ **优化 Prompt**：清晰的指令 + step-by-step 推理获得更好的结果
- ✅ **管理上下文**：避免超出 token 限制，使用压缩和截断策略
- ✅ **错误处理**：实现重试和降级策略
- ✅ **成本控制**：使用 reasoning_effort 参数控制成本
- ✅ **安全第一**：保护 API Key 和用户数据
- ✅ **使用新 API**：迁移到 Responses API 以获得更好性能

## 参考资源

- [OpenAI GPT-5 文档](https://platform.openai.com/docs/models/gpt-5)
- [Anthropic Claude 文档](https://docs.claude.com/)
- [MCP 协议](https://modelcontextprotocol.io/)
- [LangChain.js](https://js.langchain.com/)
- [Vercel AI SDK](https://sdk.vercel.ai/docs)
