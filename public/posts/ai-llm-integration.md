# AI 大模型集成实战

## AI 大模型时代来临

2023 年是 AI 大模型爆发的一年，从 ChatGPT 到 Claude，从 GPT-4 到 LLaMA，各种强大的大语言模型层出不穷。如何将这些强大的 AI 能力集成到我们的应用中，成为了每个开发者都需要掌握的技能。

## 主流大模型 API 对比

### OpenAI API

OpenAI 提供了最成熟的商业化 API 服务：

| 模型 | 上下文长度 | 特点 | 价格 |
|------|-----------|------|------|
| GPT-4 Turbo | 128K | 最强推理能力 | $10/1M tokens |
| GPT-3.5 Turbo | 16K | 性价比高 | $0.50/1M tokens |
| GPT-4o | 128K | 多模态支持 | $5/1M tokens |

### 其他主流 API

- **Claude (Anthropic)**：上下文窗口最大（200K），安全性强
- **文心一言 (百度)**：中文理解能力强，国内访问快
- **通义千问 (阿里)**：多模态能力强，生态完善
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

## Function Calling

Function Calling 允许模型调用外部函数：

```typescript
/**
 * 定义可调用的函数
 */
const functions = [
  {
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

### 模型选择策略

1. **简单任务**：使用 GPT-3.5 Turbo
2. **复杂推理**：使用 GPT-4
3. **中文场景**：考虑国内模型
4. **代码生成**：使用专门的代码模型

### Prompt 优化

```typescript
// ❌ 不好的 Prompt
const badPrompt = `
请帮我写一个函数，这个函数要能够处理用户输入，然后返回结果。
要考虑各种情况，还要有错误处理，要写得专业一点。
`;

// ✅ 好的 Prompt
const goodPrompt = `
编写一个 TypeScript 函数，要求：
1. 函数名：validateEmail
2. 参数：email: string
3. 返回值：{ valid: boolean, error?: string }
4. 功能：验证邮箱格式是否正确
5. 要求：包含错误处理和单元测试
`;
```

## 安全性考虑

### API Key 保护

> ⚠️ **重要**：永远不要在客户端代码中暴露 API Key！

- 使用环境变量存储 API Key
- 通过后端 API 代理所有 AI 请求
- 实现访问限流和用户认证

## 总结

AI 大模型的集成为我们的应用带来了无限可能：

- ✅ **选择合适的模型**：根据场景选择性价比最优的方案
- ✅ **优化 Prompt**：清晰的指令获得更好的结果
- ✅ **管理上下文**：避免超出 token 限制
- ✅ **错误处理**：实现重试和降级策略
- ✅ **成本控制**：合理使用缓存和模型选择
- ✅ **安全第一**：保护 API Key 和用户数据

## 参考资源

- [OpenAI API 文档](https://platform.openai.com/docs)
- [Vercel AI SDK](https://sdk.vercel.ai/docs)
- [LangChain](https://js.langchain.com/)

