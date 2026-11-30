---
title: "AI Token 优化实战：成本控制与性能提升的完整指南"
date: 2025-01-22
description: "从 Token 计数与定价模型、上下文压缩技术、缓存策略、Prompt 优化、请求批处理等多个维度，系统性地讲解如何将 AI 应用的成本降低 70-90%，同时保持甚至提升响应质量。"
tags: ["AI","Token","成本优化","LLM","性能优化"]
category: "人工智能"
type: note
draft: false
cover: "/image/covers/llm-token-optimization.svg"
featured: true
---
## 前言

在 AI 应用的生产环境中，Token 消耗是最大的成本来源之一。以 OpenAI GPT-4o 为例，输入和输出的成本分别达到 $2.50 和 $10.00 每百万 tokens。对于日均处理百万级请求的应用，月度成本可能轻易突破数万美元。

本文将从**Token 计数与定价模型**、**上下文压缩技术**、**缓存策略**、**Prompt 优化**、**请求批处理**等多个维度，系统性地讲解如何将 AI 应用的成本降低 70-90%，同时保持甚至提升响应质量。

## 1. Token 计数与定价模型深度解析

### 主流模型定价对比（2025年）

| 提供商 | 模型 | 输入 ($/1M tokens) | 输出 ($/1M tokens) | 上下文窗口 |
|--------|------|-------------------|-------------------|------------|
| **OpenAI** | GPT-4o | $2.50 | $10.00 | 128K |
| | GPT-4o-mini | $0.15 | $0.60 | 128K |
| | o3 | $10.00 | $40.00 | 200K |
| **Anthropic** | Claude Sonnet 4.5 | $3.00 | $15.00 | 200K |
| | Claude Haiku 3.5 | $0.80 | $4.00 | 200K |
| **DeepSeek** | DeepSeek-V3 | $0.14 | $0.28 | 128K |
| **Google** | Gemini 2.5 Pro | $1.25 | $10.00 | 1M |

### Token 计数原理

大语言模型使用**子词分词**（Subword Tokenization）将文本切分为 tokens。英文平均约 4 个字符一个 token，中文平均约 1-2 个字符一个 token。

```python
import tiktoken

# 获取编码器
enc = tiktoken.encoding_for_model("gpt-4o")

# 计数函数
def count_tokens(text: str, model: str = "gpt-4o") -> dict:
    """精确计算 tokens 并估算成本"""
    enc = tiktoken.encoding_for_model(model)
    tokens = enc.encode(text)
    
    # 估算成本（基于官方价格）
    pricing = {
        "gpt-4o": {"input": 2.50, "output": 10.00},
        "gpt-4o-mini": {"input": 0.15, "output": 0.60},
        "claude-sonnet-4-5-20250514": {"input": 3.00, "output": 15.00},
        "deepseek-chat": {"input": 0.14, "output": 0.28},
    }
    
    model_pricing = pricing.get(model, pricing["gpt-4o"])
    cost = (len(tokens) / 1e6) * (model_pricing["input"] + model_pricing["output"])
    
    return {
        "token_count": len(tokens),
        "estimated_chars": len(text),
        "chars_per_token": len(text) / len(tokens) if tokens else 0,
        "estimated_cost_usd": cost,
        "model": model
    }

# 使用示例
text = "Hello, world! This is a test of token counting."
result = count_tokens(text, "gpt-4o")
print(f"Tokens: {result['token_count']}")
print(f"Cost: ${result['estimated_cost_usd']:.6f}")
```

### 不同语言的 Token 消耗对比

```python
def compare_token_usage():
    """对比不同语言的 token 消耗"""
    
    samples = {
        "English (短句)": "Hello, how are you?",
        "English (长文)": "The quick brown fox jumps over the lazy dog. This is a sample text for token counting comparison.",
        "Chinese (短句)": "你好，世界！",
        "Chinese (长文)": "这是一个用于Token计数比较的示例文本。中文通常每个汉字就是一个Token，这使得中文在相同字符数下消耗更多的Token。",
        "Code (Python)": "def hello_world():\n    print('Hello, World!')\n\nhello_world()",
        "Code (JavaScript)": "function helloWorld() {\n    console.log('Hello, World!');\n}\n\nhelloWorld();",
    }
    
    enc = tiktoken.encoding_for_model("gpt-4o")
    
    print(f"{'内容类型':<20} {'字符数':<10} {'Tokens':<10} {'效率':<10}")
    print("-" * 60)
    
    for content_type, content in samples.items():
        tokens = len(enc.encode(content))
        efficiency = tokens / len(content) if content else 0
        print(f"{content_type:<20} {len(content):<10} {tokens:<10} {efficiency:.3f}")

compare_token_usage()
```

**输出示例**：
```
内容类型              字符数      Tokens     效率
------------------------------------------------------------
English (短句)       21          7          0.333
English (长文)       94          21         0.223
Chinese (短句)       7           4          0.571
Chinese (长文)       52          41         0.788
Code (Python)        47          20         0.426
Code (JavaScript)    58          25         0.431
```

**关键发现**：中文的 token 消耗率（0.5-0.8）远高于英文（0.2-0.4），这意味着在相同预算下，中文应用的可用 token 数量仅为英文的 1/3-1/2。

## 2. 上下文压缩技术

### 2.1 对话历史压缩

```python
import anthropic
from typing import List, Dict
from dataclasses import dataclass
from tiktoken import encoding_for_model

@dataclass
class CompressedMessage:
    """压缩后的消息"""
    role: str
    content: str
    original_tokens: int
    compressed_tokens: int

class ConversationCompressor:
    """
    对话历史压缩器
    
    策略：
    1. 保留系统提示词
    2. 保留最近 N 条消息
    3. 压缩早期消息为摘要
    """
    
    def __init__(
        self,
        model: str = "gpt-4o",
        max_context_tokens: int = 100000,
        recent_messages: int = 10,
        compression_threshold: int = 50000
    ):
        self.model = model
        self.max_context_tokens = max_context_tokens
        self.recent_messages = recent_messages
        self.compression_threshold = compression_threshold
        self.enc = encoding_for_model(model)
    
    async def compress(
        self,
        system_prompt: str,
        messages: List[Dict[str, str]],
        client: anthropic.Anthropic
    ) -> List[Dict[str, str]]:
        """压缩对话历史"""
        
        # 计算当前 token 数
        current_tokens = len(self.enc.encode(system_prompt))
        current_tokens += sum(len(self.enc.encode(m["content"])) for m in messages)
        
        # 如果未超过阈值，直接返回
        if current_tokens <= self.max_context_tokens:
            return messages
        
        # 分离最近消息和早期消息
        recent = messages[-self.recent_messages:]
        early = messages[:-self.recent_messages]
        
        # 如果早期消息为空，直接截取最近消息
        if not early:
            return messages[-self.max_context_tokens // 100:]  # 粗略截取
        
        # 生成早期消息的摘要
        summary = await self._summarize_early_messages(early, client)
        
        # 构建压缩后的消息列表
        compressed = [
            {
                "role": "system",
                "content": f"{system_prompt}\n\n[以下是对之前对话的摘要：{summary}]"
            }
        ] + recent
        
        return compressed
    
    async def _summarize_early_messages(
        self,
        early_messages: List[Dict[str, str]],
        client: anthropic.Anthropic
    ) -> str:
        """生成早期消息的摘要"""
        
        messages_text = "\n".join([
            f"{m['role']}: {m['content'][:200]}"  # 截取前200字符
            for m in early_messages
        ])
        
        response = await client.messages.create(
            model="claude-sonnet-4-5-20250929",
            max_tokens=500,
            messages=[{
                "role": "user",
                "content": f"""请用 300 tokens 以内总结以下对话的要点：

{messages_text}

请总结：
1. 用户的主要问题和需求
2. AI 提供的主要回答和建议
3. 重要的结论或决定
4. 任何未完成的任务或问题"""
            }]
        )
        
        return response.content[0].text
```

### 2.2 检索式上下文压缩（RAG 压缩）

```python
from typing import List, Dict, Optional
import numpy as np

class SemanticCompressor:
    """
    基于语义相似度的上下文压缩
    
    原理：
    1. 将上下文切分成多个块
    2. 计算每个块与查询的语义相似度
    3. 保留最相关的块，压缩不相关的块
    """
    
    def __init__(
        self,
        embedding_model,
        max_tokens: int = 8000,
        chunk_size: int = 500,
        relevance_threshold: 0.3
    ):
        self.embedding_model = embedding_model
        self.max_tokens = max_tokens
        self.chunk_size = chunk_size
        self.relevance_threshold = relevance_threshold
    
    def compress(
        self,
        query: str,
        context: str,
        retrieve_top_k: int = 5
    ) -> str:
        """压缩上下文"""
        
        # 切分上下文
        chunks = self._split_into_chunks(context)
        
        # 计算每个块的嵌入
        chunk_embeddings = [
            self.embedding_model.encode(chunk)
            for chunk in chunks
        ]
        
        # 计算查询嵌入
        query_embedding = self.embedding_model.encode(query)
        
        # 计算相似度
        similarities = [
            self._cosine_similarity(query_embedding, chunk_emb)
            for chunk_emb in chunk_embeddings
        ]
        
        # 按相似度排序
        ranked_chunks = sorted(
            zip(similarities, chunks),
            key=lambda x: x[0],
            reverse=True
        )
        
        # 选择高相似度的块
        selected = []
        selected_tokens = 0
        
        for similarity, chunk in ranked_chunks:
            if similarity < self.relevance_threshold:
                # 低相似度块压缩成摘要
                summary = self._compress_chunk(chunk)
                if selected_tokens + len(summary) <= self.max_tokens:
                    selected.append(f"[相关度:{similarity:.2f}] {summary}")
                    selected_tokens += len(summary)
            else:
                # 高相似度块保留完整
                chunk_tokens = len(chunk.split())
                if selected_tokens + chunk_tokens <= self.max_tokens:
                    selected.append(chunk)
                    selected_tokens += chunk_tokens
        
        return "\n\n".join(selected)
    
    def _split_into_chunks(self, text: str) -> List[str]:
        """将文本切分成块"""
        words = text.split()
        chunks = []
        current_chunk = []
        current_length = 0
        
        for word in words:
            if current_length + len(word) > self.chunk_size:
                chunks.append(" ".join(current_chunk))
                current_chunk = [word]
                current_length = 0
            else:
                current_chunk.append(word)
                current_length += len(word) + 1  # +1 for space
        
        if current_chunk:
            chunks.append(" ".join(current_chunk))
        
        return chunks
    
    def _compress_chunk(self, chunk: str) -> str:
        """压缩单个块为摘要"""
        # 简单的提取式摘要：取第一句和最后一句
        sentences = chunk.split(". ")
        if len(sentences) <= 2:
            return chunk
        
        # 返回首尾句
        return f"{sentences[0]}. ... {sentences[-1]}."
    
    def _cosine_similarity(self, a: np.ndarray, b: np.ndarray) -> float:
        """计算余弦相似度"""
        return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))
```

### 2.3 层级化上下文管理

```python
from collections import deque
from dataclasses import dataclass
from typing import List, Optional
import time

@dataclass
class ContextEntry:
    """上下文条目"""
    role: str
    content: str
    timestamp: float
    importance: float  # 0-1
    token_count: int

class HierarchicalContextManager:
    """
    层级化上下文管理器
    
    结构：
    - System Level: 系统提示词（永久保留）
    - Core Level: 核心信息（高优先级）
    - Recent Level: 最近消息（有限保留）
    - Archived Level: 归档摘要（压缩存储）
    """
    
    def __init__(
        self,
        system_level_tokens: int = 8000,
        core_level_tokens: int = 16000,
        recent_level_tokens: int = 8000,
        archive_level_tokens: int = 4000
    ):
        self.system_level = []  # system prompt
        self.core_level = deque(maxlen=core_level_tokens)
        self.recent_level = deque(maxlen=recent_level_tokens)
        self.archive_level = deque(maxlen=archive_level_tokens)
        
        self.token_limits = {
            "system": system_level_tokens,
            "core": core_level_tokens,
            "recent": recent_level_tokens,
            "archive": archive_level_tokens
        }
    
    def add_message(
        self,
        role: str,
        content: str,
        token_count: int,
        importance: float = 0.5,
        level: str = "recent"
    ):
        """添加消息到对应层级"""
        entry = ContextEntry(
            role=role,
            content=content,
            timestamp=time.time(),
            importance=importance,
            token_count=token_count
        )
        
        if level == "system":
            self.system_level.append(entry)
        elif level == "core":
            self.core_level.append(entry)
        elif level == "archive":
            self.archive_level.append(entry)
        else:
            self.recent_level.append(entry)
    
    def build_context(self, available_tokens: int) -> List[Dict[str, str]]:
        """构建满足 token 限制的上下文"""
        
        # 1. 首先添加系统提示词
        context = [
            {"role": e.role, "content": e.content}
            for e in self.system_level
        ]
        system_tokens = sum(e.token_count for e in self.system_level)
        
        # 2. 优先级排序：core > recent > archive
        remaining_tokens = available_tokens - system_tokens
        
        all_entries = {
            "core": list(self.core_level),
            "recent": list(self.recent_level),
            "archive": list(self.archive_level)
        }
        
        # 按重要性和时间排序
        sorted_entries = []
        for level, entries in all_entries.items():
            for entry in entries:
                sorted_entries.append((entry.importance, entry.timestamp, entry))
        
        sorted_entries.sort(key=lambda x: (x[0], x[1]), reverse=True)
        
        # 3. 选择条目直到达到 token 限制
        selected = []
        selected_tokens = 0
        
        for importance, timestamp, entry in sorted_entries:
            if selected_tokens + entry.token_count <= remaining_tokens:
                selected.append({
                    "role": entry.role,
                    "content": entry.content
                })
                selected_tokens += entry.token_count
            else:
                # 尝试压缩并添加
                compressed = self._compress_entry(entry, remaining_tokens - selected_tokens)
                if compressed:
                    selected.append(compressed)
                    break
        
        return context + selected
    
    def _compress_entry(
        self,
        entry: ContextEntry,
        max_tokens: int
    ) -> Optional[Dict[str, str]]:
        """压缩条目"""
        if entry.token_count <= max_tokens:
            return {"role": entry.role, "content": entry.content}
        
        # 截取（简单压缩）
        words = entry.content.split()
        if len(words) > max_tokens * 0.75:  # 假设平均 0.75 words/token
            truncated = " ".join(words[:int(max_tokens * 0.75)])
            return {"role": entry.role, "content": f"[摘要] {truncated}"}
        
        return None
    
    def get_token_usage(self) -> Dict[str, int]:
        """获取各层级的 token 使用情况"""
        return {
            "system": sum(e.token_count for e in self.system_level),
            "core": sum(e.token_count for e in self.core_level),
            "recent": sum(e.token_count for e in self.recent_level),
            "archive": sum(e.token_count for e in self.archive_level)
        }
```

## 3. 缓存策略详解

### 3.1 精确匹配缓存（Redis）

```python
import redis
import json
import hashlib
import pickle
from typing import Any, Optional, Dict
from dataclasses import dataclass
from datetime import timedelta

@dataclass
class CacheEntry:
    """缓存条目"""
    key: str
    value: Any
    tokens: int
    created_at: float
    ttl_seconds: int

class LLMCache:
    """
    LLM 响应缓存
    
    策略：
    1. 精确匹配：基于输入的 hash
    2. TTL 管理：自动过期
    3. Token 统计：追踪节省量
    """
    
    def __init__(
        self,
        host: str = "localhost",
        port: int = 6379,
        db: int = 0,
        default_ttl: int = 3600,  # 1小时
        max_memory: str = "1gb"
    ):
        self.redis_client = redis.Redis(
            host=host,
            port=port,
            db=db,
            decode_responses=True
        )
        
        self.default_ttl = timedelta(seconds=default_ttl)
        
        # 统计信息
        self.stats = {
            "hits": 0,
            "misses": 0,
            "tokens_saved": 0
        }
    
    def _generate_key(
        self,
        model: str,
        messages: List[Dict[str, str]],
        params: Optional[Dict] = None
    ) -> str:
        """生成缓存键"""
        key_data = {
            "model": model,
            "messages": messages,
            "params": params or {}
        }
        
        # 序列化并 hash
        key_str = json.dumps(key_data, sort_keys=True)
        key_hash = hashlib.sha256(key_str.encode()).hexdigest()
        
        return f"llm:cache:{key_hash[:32]}"
    
    async def get(
        self,
        model: str,
        messages: List[Dict[str, str]],
        params: Optional[Dict] = None
    ) -> Optional[Dict]:
        """获取缓存的响应"""
        key = self._generate_key(model, messages, params)
        
        cached = self.redis_client.get(key)
        if cached:
            self.stats["hits"] += 1
            entry = json.loads(cached)
            
            # 统计 token 节省
            self.stats["tokens_saved"] += entry.get("total_tokens", 0)
            
            return entry
        
        self.stats["misses"] += 1
        return None
    
    async def set(
        self,
        model: str,
        messages: List[Dict[str, str]],
        response: Dict,
        params: Optional[Dict] = None,
        ttl: Optional[int] = None
    ):
        """缓存响应"""
        key = self._generate_key(model, messages, params)
        
        entry = {
            "response": response,
            "total_tokens": response.get("usage", {}).get("total_tokens", 0),
            "created_at": time.time(),
            "model": model
        }
        
        self.redis_client.setex(
            key,
            ttl or self.default_ttl,
            json.dumps(entry)
        )
    
    def invalidate(self, pattern: str = "*"):
        """清除匹配的缓存"""
        keys = self.redis_client.keys(f"llm:cache:*{pattern}*")
        if keys:
            self.redis_client.delete(*keys)
    
    def get_stats(self) -> Dict:
        """获取缓存统计"""
        total = self.stats["hits"] + self.stats["misses"]
        hit_rate = self.stats["hits"] / total if total > 0 else 0
        
        return {
            **self.stats,
            "total_requests": total,
            "hit_rate": f"{hit_rate * 100:.1f}%",
            "tokens_per_hit": self.stats["tokens_saved"] / max(self.stats["hits"], 1)
        }

# 使用示例
async def cached_llm_call():
    cache = LLMCache(host="localhost", port=6379)
    
    messages = [{"role": "user", "content": "什么是人工智能？"}]
    
    # 尝试获取缓存
    cached = await cache.get("gpt-4o", messages)
    if cached:
        print(f"缓存命中！节省 tokens: {cached['total_tokens']}")
        return cached["response"]
    
    # 调用 LLM
    response = await openai.ChatCompletion.create(
        model="gpt-4o",
        messages=messages
    )
    
    # 缓存结果
    await cache.set("gpt-4o", messages, response)
    
    return response
```

### 3.2 语义缓存（GPTCache）

```python
from gptcache import cache
from gptcache.embedding import OpenAI as GPTEmbed
from gptcache.manager import manager_factory
from gptcache.similarity_evaluation.onnx import OnnxModelEvaluation

# 初始化语义缓存
def init_semantic_cache():
    """初始化语义缓存"""
    
    # 嵌入模型（用于将查询转换为向量）
    embedding_func = GPTEmbed(model="text-embedding-3-large")
    
    # 数据管理器（存储嵌入和元数据）
    data_manager = manager_factory(
        strategy="all",  # 使用所有可用存储
        vector_params={"dimension": 3072},
        scalar_params={"path": "./cache_data"}
    )
    
    # 相似度评估器
    evaluation = OnnxModelEvaluation()
    
    # 初始化缓存
    cache.init(
        embedding_func=embedding_func,
        data_manager=data_manager,
        similarity_evaluation=evaluation,
    )
    
    return cache

# 使用语义缓存
async def semantic_cache_example():
    cache = init_semantic_cache()
    
    # 第一次调用（缓存未命中）
    messages = [{"role": "user", "content": "请解释机器学习的基本概念"}]
    
    # GPT-4o 调用（会被缓存）
    response = await openai.ChatCompletion.acreate(
        model="gpt-4o",
        messages=messages
    )
    
    # 存储到缓存
    cache_data = {
        "messages": messages,
        "response": response,
        "model": "gpt-4o"
    }
    cache.store("semantic_key", cache_data)
    
    # 第二次调用（相似的查询应该命中缓存）
    similar_messages = [{"role": "user", "content": "什么是机器学习？"}]
    
    # 检查语义相似度
    is_similar = cache.check(
        prompt="什么是机器学习？",
        model_name="gpt-4o"
    )
    
    if is_similar:
        print(f"语义缓存命中！相似度: {is_similar.return_value.similarity:.2f}")
        return is_similar.return_value
    
    return response
```

### 3.3 Prompt 前缀缓存（Anthropic 特有）

```python
import anthropic

client = Anthropic()

async def prefix_caching_example():
    """使用 Anthropic 的 Prompt 缓存"""
    
    # 系统提示词（会被缓存）
    system_prompt = """你是专业的代码审查助手。
你的职责包括：
1. 检查代码中的潜在 bug
2. 发现安全漏洞
3. 评估代码性能
4. 检查代码风格和规范
5. 提出改进建议

请始终提供详细、专业的反馈。"""
    
    # 用户查询
    user_message = """请审查以下 Python 代码：

def process_user_data(user_id, data):
    query = f"SELECT * FROM users WHERE id = {user_id}"
    conn.execute(query)
    return data.update(user_id=user_id)
"""
    
    # 使用 cache_control 标记需要缓存的部分
    response = await client.messages.create(
        model="claude-sonnet-4-5-20250929",
        max_tokens=2048,
        messages=[
            {
                "type": "text",
                "text": user_message
            }
        ],
        system=[
            {
                "type": "text",
                "text": system_prompt,
                "cache_control": {"type": "ephemeral"}  # 标记为缓存
            }
        ]
    )
    
    # 检查缓存使用情况
    print(f"Cache write tokens: {response.usage.cache_write_input_tokens}")
    print(f"Cache read tokens: {response.usage.cache_read_input_tokens}")
    
    # 后续请求会利用缓存
    # 相同的系统提示词会被复用，大幅降低输入 token 成本
```

## 4. Prompt 优化策略

### 4.1 精简系统提示词

```python
import re
from typing import List, Dict

class PromptOptimizer:
    """Prompt 优化器"""
    
    def __init__(self):
        # 要移除的冗余模式
        REMOVAL_PATTERNS = [
            r"(请|请你|您).{0,20}(回答|回答以下|回答这个问题)",
            r"作为.{0,30}(助手|专家|角色)",
            r"你的.{0,20}是.{0,30}",
            r".{0,50}请.{0,50}确保.{0,50}",
            r"(非常|特别|极其).{0,10}(重要|关键|必要)",
        ]
        
        self.removal_patterns = [re.compile(p, re.IGNORECASE) for p in REMOVAL_PATTERNS]
    
    def optimize_system_prompt(self, prompt: str) -> str:
        """优化系统提示词"""
        optimized = prompt
        
        # 移除冗余表达
        for pattern in self.removal_patterns:
            optimized = pattern.sub("", optimized)
        
        # 移除重复空格和换行
        optimized = re.sub(r'\s+', ' ', optimized)
        optimized = optimized.strip()
        
        # 统计优化效果
        original_tokens = len(prompt.split())
        optimized_tokens = len(optimized.split())
        
        reduction = (1 - optimized_tokens / original_tokens) * 100 if original_tokens > 0 else 0
        
        return {
            "optimized_prompt": optimized,
            "original_tokens": original_tokens,
            "optimized_tokens": optimized_tokens,
            "reduction_percent": f"{reduction:.1f}%"
        }

# 使用示例
optimizer = PromptOptimizer()

verbose_prompt = """
请你作为一个专业的代码审查助手。你的职责非常重要，包括检查代码中的潜在bug，
发现安全漏洞，评估代码性能，检查代码风格和规范，并且要提出改进建议。
请务必确保你的反馈是详细的、专业的。请特别注意安全问题，这是非常关键的。
请尽可能全面地审查代码，发现所有可能的问题。
"""

result = optimizer.optimize_system_prompt(verbose_prompt)
print(f"优化前 tokens: {result['original_tokens']}")
print(f"优化后 tokens: {result['optimized_tokens']}")
print(f"压缩率: {result['reduction_percent']}")
print(f"优化后提示词:\n{result['optimized_prompt']}")
```

### 4.2 使用 XML 标签结构化 Prompt

```python
# 优化前（低效结构）
BAD_PROMPT = """
You are a helpful assistant that helps with coding tasks.
When I give you code, you should review it for bugs, security issues,
performance problems, and style violations. You should explain any problems
you find and suggest improvements. Be thorough in your review.
Please format your response with clear sections.
"""

# 优化后（高效结构）
GOOD_PROMPT = """<role>code_reviewer</role>

<task>
Review code for:
1. Bugs and errors
2. Security vulnerabilities
3. Performance issues
4. Style violations
</task>

<output_format>
## 审查结果

### 问题列表
- [问题描述] (严重程度)

### 改进建议
1. 建议内容

### 总体评分
X/10
</output_format>

<code_to_review>
{code}
</code_to_review>
"""

def compare_prompt_efficiency():
    """比较 Prompt 效率"""
    enc = tiktoken.encoding_for_model("gpt-4o")
    
    bad_tokens = len(enc.encode(BAD_PROMPT))
    good_tokens = len(enc.encode(GOOD_PROMPT))
    
    print(f"低效 Prompt tokens: {bad_tokens}")
    print(f"高效 Prompt tokens: {good_tokens}")
    print(f"节省: {(1 - good_tokens/bad_tokens) * 100:.1f}%")

compare_prompt_efficiency()
```

### 4.3 Few-shot 示例优化

```python
# 低效的 few-shot 示例
BAD_FEW_SHOT = """
Here are some examples of good responses:

Example 1:
User: What is 2+2?
Assistant: The answer is 4.

Example 2:
User: What is 3+3?
Assistant: The answer is 6.

Example 3:
User: What is 5+5?
Assistant: The answer is 10.

Now answer this question:
User: What is 7+7?
"""

# 高效的 few-shot 示例（使用 XML 和压缩格式）
GOOD_FEW_SHOT = """<examples>
Q: 2+2=?
A: 4

Q: 3+3=?
A: 6

Q: 5+5=?
A: 10
</examples>

Q: 7+7=?
A:"""

def count_fewshot_efficiency():
    """计算 few-shot 效率"""
    enc = tiktoken.encoding_for_model("gpt-4o")
    
    bad = len(enc.encode(BAD_FEW_SHOT))
    good = len(enc.encode(GOOD_FEW_SHOT))
    
    print(f"低效格式: {bad} tokens")
    print(f"高效格式: {good} tokens")
    print(f"节省: {(1 - good/bad) * 100:.1f}%")

count_fewshot_efficiency()
```

## 5. 请求批处理与成本优化

### 5.1 批处理 API 调用

```python
import asyncio
from typing import List, Dict, Callable
from dataclasses import dataclass
from datetime import datetime
import time

@dataclass
class BatchItem:
    """批处理项"""
    id: str
    data: any
    priority: int  # 1-10, 越高越优先
    created_at: float
    callback: Callable

class BatchProcessor:
    """
    请求批处理器
    
    策略：
    1. 收集请求直到达到批次大小或超时
    2. 按优先级排序
    3. 批量发送以减少 API 调用次数
    """
    
    def __init__(
        self,
        max_batch_size: int = 20,
        max_wait_time: float = 1.0,  # 秒
        max_concurrent_batches: int = 5
    ):
        self.max_batch_size = max_batch_size
        self.max_wait_time = max_wait_time
        self.max_concurrent_batches = max_concurrent_batches
        
        self.pending_queue: List[BatchItem] = []
        self.processing_count = 0
        
        self.semaphore = asyncio.Semaphore(max_concurrent_batches)
    
    async def add(self, item: BatchItem):
        """添加请求到批次"""
        self.pending_queue.append(item)
        
        # 检查是否可以开始处理
        if len(self.pending_queue) >= self.max_batch_size:
            await self._process_batch()
    
    async def _process_batch(self):
        """处理当前批次"""
        if not self.pending_queue:
            return
        
        async with self.semaphore:
            self.processing_count += 1
            
            # 按优先级排序
            batch = sorted(
                self.pending_queue,
                key=lambda x: (-x.priority, x.created_at)
            )[:self.max_batch_size]
            
            # 清除已处理的项
            batch_ids = {item.id for item in batch}
            self.pending_queue = [
                item for item in self.pending_queue
                if item.id not in batch_ids
            ]
            
            # 模拟批量处理
            results = await self._batch_inference([item.data for item in batch])
            
            # 调用回调
            for item, result in zip(batch, results):
                if item.callback:
                    await item.callback(item.id, result)
            
            self.processing_count -= 1
    
    async def _batch_inference(self, batch_data: List[any]) -> List[any]:
        """批量推理（由子类实现）"""
        # 实际实现中，这里会调用 LLM 的批处理 API
        # 例如 OpenAI Batch API 或 Anthropic Message Batches
        return [None] * len(batch_data)
    
    async def flush(self):
        """清空所有待处理请求"""
        while self.pending_queue:
            await self._process_batch()
            await asyncio.sleep(0.1)  # 短暂休眠让其他任务有机会执行

# OpenAI Batch API 集成
class OpenAIBatchProcessor(BatchProcessor):
    """OpenAI Batch API 批处理器"""
    
    def __init__(self, api_key: str, **kwargs):
        super().__init__(**kwargs)
        self.api_key = api_key
        self.base_url = "https://api.openai.com/v1"
    
    async def _batch_inference(self, batch_data: List[Dict]) -> List[Dict]:
        """使用 OpenAI Batch API"""
        import httpx
        
        async with httpx.AsyncClient() as client:
            # 构建批量请求
            requests = []
            for idx, item in enumerate(batch_data):
                requests.append({
                    "custom_id": f"request_{idx}",
                    "method": "POST",
                    "url": "/v1/chat/completions",
                    "body": {
                        "model": item.get("model", "gpt-4o"),
                        "messages": item.get("messages", []),
                        "max_tokens": item.get("max_tokens", 1024)
                    }
                })
            
            # 提交批量任务
            response = await client.post(
                f"{self.base_url}/batches",
                headers={"Authorization": f"Bearer {self.api_key}"},
                json={"input_file_id": None, "endpoint": "/v1/chat/completions", "batch_size": len(requests)}
            )
            
            # 处理响应
            return response.json()
```

### 5.2 模型智能选择

```python
from enum import Enum
from dataclasses import dataclass
from typing import Dict, Tuple

class TaskComplexity(Enum):
    SIMPLE = "simple"
    MEDIUM = "medium"
    COMPLEX = "complex"

@dataclass
class ModelConfig:
    name: str
    input_cost: float  # per 1M tokens
    output_cost: float  # per 1M tokens
    quality_score: float  # 0-1
    latency_ms: float
    max_tokens: int

MODEL_CONFIGS = {
    "gpt-4o": ModelConfig(
        name="gpt-4o",
        input_cost=2.50,
        output_cost=10.00,
        quality_score=0.95,
        latency_ms=2000,
        max_tokens=4096
    ),
    "gpt-4o-mini": ModelConfig(
        name="gpt-4o-mini",
        input_cost=0.15,
        output_cost=0.60,
        quality_score=0.85,
        latency_ms=500,
        max_tokens=4096
    ),
    "claude-haiku": ModelConfig(
        name="claude-haiku-3-5-20250514",
        input_cost=0.80,
        output_cost=4.00,
        quality_score=0.88,
        latency_ms=800,
        max_tokens=4096
    )
}

class ModelSelector:
    """智能模型选择器"""
    
    def select(
        self,
        task_complexity: TaskComplexity,
        quality_requirement: float,
        budget_constraint: float,
        latency_requirement: float
    ) -> Tuple[ModelConfig, str]:
        """选择最佳模型"""
        
        candidates = []
        
        for name, config in MODEL_CONFIGS.items():
            # 质量筛选
            if config.quality_score < quality_requirement:
                continue
            
            # 延迟筛选
            if config.latency_ms > latency_requirement:
                continue
            
            # 成本效益评分
            cost_effectiveness = (
                config.quality_score /
                ((config.input_cost + config.output_cost) / 2)
            )
            
            candidates.append((name, config, cost_effectiveness))
        
        if not candidates:
            # 如果没有完全满足的，返回最便宜的
            cheapest = min(MODEL_CONFIGS.values(), key=lambda x: x.input_cost)
            return cheapest, "fallback"
        
        # 根据任务复杂度调整权重
        if task_complexity == TaskComplexity.SIMPLE:
            # 简单任务优先考虑成本
            candidates.sort(key=lambda x: x[2], reverse=True)
        elif task_complexity == TaskComplexity.COMPLEX:
            # 复杂任务优先考虑质量
            candidates.sort(key=lambda x: x[1].quality_score, reverse=True)
        else:
            # 平衡选择
            candidates.sort(key=lambda x: x[2] * 0.5 + x[1].quality_score * 0.5, reverse=True)
        
        return candidates[0][1], candidates[0][0]

# 使用示例
selector = ModelSelector()

# 简单任务
model, reason = selector.select(
    task_complexity=TaskComplexity.SIMPLE,
    quality_requirement=0.7,
    budget_constraint=1.0,
    latency_requirement=1000
)
print(f"简单任务选择: {model.name} ({reason})")

# 复杂任务
model, reason = selector.select(
    task_complexity=TaskComplexity.COMPLEX,
    quality_requirement=0.95,
    budget_constraint=10.0,
    latency_requirement=5000
)
print(f"复杂任务选择: {model.name} ({reason})")
```

## 6. 完整成本监控系统

```python
import time
from datetime import datetime, timedelta
from dataclasses import dataclass, field
from typing import Dict, List, Optional
from collections import defaultdict
import json

@dataclass
class RequestRecord:
    """请求记录"""
    request_id: str
    model: str
    input_tokens: int
    output_tokens: int
    cost: float
    latency_ms: float
    timestamp: float
    cache_hit: bool = False

class CostMonitor:
    """成本监控器"""
    
    def __init__(self, pricing: Dict[str, Dict]):
        self.pricing = pricing  # {"model": {"input": x, "output": y}}
        self.records: List[RequestRecord] = []
        self.daily_budget = 100.0  # 默认每日预算
        self.alerts = []
    
    def record_request(
        self,
        request_id: str,
        model: str,
        input_tokens: int,
        output_tokens: int,
        latency_ms: float,
        cache_hit: bool = False
    ):
        """记录请求"""
        pricing = self.pricing.get(model, {"input": 2.50, "output": 10.00})
        cost = (
            input_tokens / 1e6 * pricing["input"] +
            output_tokens / 1e6 * pricing["output"]
        )
        
        record = RequestRecord(
            request_id=request_id,
            model=model,
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            cost=cost,
            latency_ms=latency_ms,
            timestamp=time.time(),
            cache_hit=cache_hit
        )
        
        self.records.append(record)
        
        # 成本告警
        daily_cost = self.get_daily_cost()
        if daily_cost > self.daily_budget * 0.8:
            self.alerts.append({
                "type": "warning",
                "message": f"Daily cost ({daily_cost:.2f}) reached 80% of budget",
                "timestamp": time.time()
            })
    
    def get_daily_cost(self) -> float:
        """获取今日成本"""
        today_start = datetime.now().replace(
            hour=0, minute=0, second=0, microsecond=0
        ).timestamp()
        
        return sum(
            r.cost for r in self.records
            if r.timestamp >= today_start
        )
    
    def get_daily_tokens(self) -> Dict[str, int]:
        """获取今日 token 使用"""
        today_start = datetime.now().replace(
            hour=0, minute=0, second=0, microsecond=0
        ).timestamp()
        
        stats = {"input": 0, "output": 0, "total": 0}
        for r in self.records:
            if r.timestamp >= today_start:
                stats["input"] += r.input_tokens
                stats["output"] += r.output_tokens
                stats["total"] += r.input_tokens + r.output_tokens
        
        return stats
    
    def get_cache_stats(self) -> Dict:
        """获取缓存统计"""
        hits = sum(1 for r in self.records if r.cache_hit)
        total = len(self.records)
        
        return {
            "hits": hits,
            "misses": total - hits,
            "hit_rate": f"{hits/total*100:.1f}%" if total > 0 else "0%",
            "tokens_saved": sum(
                r.input_tokens + r.output_tokens
                for r in self.records if r.cache_hit
            )
        }
    
    def generate_report(self) -> Dict:
        """生成成本报告"""
        daily_cost = self.get_daily_cost()
        daily_tokens = self.get_daily_tokens()
        cache_stats = self.get_cache_stats()
        
        # 按模型分组
        model_costs = defaultdict(float)
        for r in self.records:
            model_costs[r.model] += r.cost
        
        return {
            "period": "daily",
            "generated_at": datetime.now().isoformat(),
            "cost": {
                "total": daily_cost,
                "by_model": dict(model_costs),
                "budget": self.daily_budget,
                "budget_remaining": max(0, self.daily_budget - daily_cost)
            },
            "tokens": daily_tokens,
            "cache": cache_stats,
            "alerts": self.alerts[-10:],  # 最近10条告警
            "projected_monthly_cost": daily_cost * 30
        }

# 使用示例
monitor = CostMonitor({
    "gpt-4o": {"input": 2.50, "output": 10.00},
    "gpt-4o-mini": {"input": 0.15, "output": 0.60},
    "claude-sonnet-4-5-20250514": {"input": 3.00, "output": 15.00}
})

# 模拟记录请求
monitor.record_request(
    request_id="req_001",
    model="gpt-4o",
    input_tokens=500,
    output_tokens=1000,
    latency_ms=1500,
    cache_hit=False
)

monitor.record_request(
    request_id="req_002",
    model="gpt-4o-mini",
    input_tokens=100,
    output_tokens=200,
    latency_ms=300,
    cache_hit=True
)

# 生成报告
report = monitor.generate_report()
print(json.dumps(report, indent=2))
```

## 7. 成本优化效果对比

### 优化前后对比表

| 优化策略 | 实施难度 | 预期节省 | 实施时间 |
|----------|----------|----------|----------|
| **缓存命中** | 低 | 70-90% | 1天 |
| **Prompt 精简** | 低 | 15-30% | 1天 |
| **上下文压缩** | 中 | 30-50% | 3天 |
| **模型智能选择** | 中 | 40-60% | 2天 |
| **批处理请求** | 中 | 20-40% | 3天 |
| **语义缓存** | 中 | 40-60% | 4天 |
| **综合优化** | 高 | **70-90%** | 1-2周 |

### 成本计算示例

假设场景：
- 日均请求量：100,000 次
- 平均输入 tokens：1,000
- 平均输出 tokens：500
- 使用模型：GPT-4o

**优化前成本**：
```
日输入 tokens: 100,000 × 1,000 = 100M
日输出 tokens: 100,000 × 500 = 50M
日成本: (100 + 50) / 1M × ($2.50 + $10.00) / 2 = $625
月成本: $625 × 30 = $18,750
年成本: $18,750 × 12 = $225,000
```

**优化后成本**（综合优化，假设节省 80%）：
```
月成本: $18,750 × 0.2 = $3,750
年成本: $225,000 × 0.2 = $45,000
节省: $180,000/年
```

## 结论

Token 优化是一个系统工程，需要从多个维度综合考虑。通过本文介绍的技术和策略，可以实现：

1. **成本降低 70-90%**：通过缓存、压缩、模型选择等组合策略
2. **响应质量保持**：优化不影响甚至提升响应质量
3. **可观测性**：完善的监控和报告系统

关键建议：
1. **从缓存开始**：实现简单，收益最大
2. **渐进式优化**：先实现基础优化，再逐步深入
3. **持续监控**：建立成本监控体系，及时发现异常
4. **A/B 测试**：验证优化效果，持续迭代

## 参考资源

- [OpenAI Tokenizer](https://platform.openai.com/tokenizer)
- [Anthropic Token 计算](https://docs.anthropic.com/claudeaude/docs/about-claude-a-models)
- [Tiktoken GitHub](https://github.com/openai/tiktoken)
- [GPTCache GitHub](https://github.com/zilliztech/GPTCache)
- [OpenAI Batch API](https://platform.openai.com/docs/guides/batch)
