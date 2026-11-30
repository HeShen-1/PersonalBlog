---
title: "AI Agent 内存体系设计：从短期记忆到长期知识的完整架构"
date: 2025-01-22
description: "深入探讨 AI Agent 内存体系的设计原理、实现模式和最佳实践，涵盖从对话级别的短期记忆到跨会话的长期知识存储的完整技术栈。"
tags: ["AI","Agent","Memory","架构设计","LLM"]
category: "人工智能"
type: note
draft: false
cover: "/image/covers/ai-agent-memory-architecture.svg"
featured: true
---
## 前言

在构建智能 Agent 系统时，"记忆"是一个核心挑战。人类大脑有不同的记忆系统——短期记忆、工作记忆、长期记忆——每种都有其特定的功能和限制。AI Agent 同样需要精心设计的记忆体系来支撑复杂的任务执行、个性化交互和持续学习。

本文将深入探讨 AI Agent 内存体系的设计原理、实现模式和最佳实践，涵盖从对话级别的短期记忆到跨会话的长期知识存储的完整技术栈。

## Agent 内存体系概述

### 为什么需要内存体系？

```mermaid
graph TB
    subgraph 对话1
        U1[User: 我叫张三]
        A1[Agent: 你好张三，很高兴认识你！]
    end
    
    subgraph 同一会话
        U2[User: 我叫什么名字？]
        A2[Agent: 你叫张三 ✓]
    end
    
    subgraph 新会话
        U3[User: 我叫什么名字？]
        A3[Agent: 抱歉，我不知道 ✗]
    end
    
    U1 --> A1
    U1 -.-> A2
    U1 -.->|信息丢失| A3
    
    A2 -->|记住| S[短期记忆]
    A3 -->|无法回忆| P[问题: 信息无法跨会话保留]
```

### 内存类型分类

| 类型 | 容量 | 持久性 | 用途 | 实现方式 |
|------|------|--------|------|----------|
| **短期记忆** | ~4-7 项 | 会话内 | 当前任务上下文 | Message Buffer |
| **工作记忆** | ~20 tokens/item | 会话内 | 推理过程 | Sliding Window |
| **情景记忆** | 视实现而定 | 可持久化 | 交互历史 | Vector DB + Chat History |
| **语义记忆** | 无限 | 持久化 | 知识图谱 | Knowledge Graph |
| **程序记忆** | 无限 | 持久化 | 技能/工具 | Tool Registry |

## 短期记忆：消息缓冲

### 滑动窗口实现

```python
from collections import deque
from dataclasses import dataclass
from typing import List, Dict, Optional
import time
import hashlib
from tiktoken import encoding_for_model

@dataclass
class Message:
    """消息结构"""
    role: str  # system, user, assistant, tool
    content: str
    timestamp: float = None
    token_count: int = 0
    
    def __post_init__(self):
        if self.timestamp is None:
            self.timestamp = time.time()
        if self.token_count == 0:
            enc = encoding_for_model("gpt-4o")
            self.token_count = len(enc.encode(self.content))

class SlidingWindowBuffer:
    """
    滑动窗口消息缓冲区
    
    特性：
    1. 基于 token 数量的滑动窗口
    2. 保留最近的上下文
    3. 支持系统消息固定
    4. 去重机制
    """
    
    def __init__(
        self,
        max_tokens: int = 8000,
        keep_system: bool = True,
        deduplicate: bool = True
    ):
        self.max_tokens = max_tokens
        self.keep_system = keep_system
        self.deduplicate = deduplicate
        
        self.buffer: deque = deque()
        self.message_hashes = set()
        
        self.total_tokens = 0
    
    def add_message(self, role: str, content: str) -> bool:
        """添加消息，返回是否成功"""
        # 计算消息哈希（用于去重）
        if self.deduplicate:
            msg_hash = hashlib.sha256(f"{role}:{content}".encode()).hexdigest()
            if msg_hash in self.message_hashes:
                return False  # 重复消息
            self.message_hashes.add(msg_hash)
        
        message = Message(role=role, content=content)
        
        # 如果保留系统消息，确保它始终在最前面
        if role == "system" and self.keep_system:
            # 移除旧系统消息
            self._remove_messages_by_role("system")
            self.buffer.appendleft(message)
        else:
            self.buffer.append(message)
        
        self.total_tokens += message.token_count
        
        # 裁剪过长的缓冲区
        self._trim()
        
        return True
    
    def _remove_messages_by_role(self, role: str):
        """移除特定角色的所有消息"""
        new_buffer = deque()
        for msg in self.buffer:
            if msg.role != role:
                new_buffer.append(msg)
            else:
                self.total_tokens -= msg.token_count
        self.buffer = new_buffer
    
    def _trim(self):
        """裁剪缓冲区以符合 token 限制"""
        while self.total_tokens > self.max_tokens and self.buffer:
            # 从前面开始裁剪（保留最新的）
            if self.keep_system and self.buffer[0].role == "system":
                # 不能裁剪系统消息，裁剪第二个
                if len(self.buffer) > 1:
                    old_msg = self.buffer[1]
                    self.buffer.remove(old_msg)
                    self.total_tokens -= old_msg.token_count
                else:
                    break
            else:
                old_msg = self.buffer.popleft()
                self.total_tokens -= old_msg.token_count
                if self.deduplicate:
                    msg_hash = hashlib.sha256(f"{old_msg.role}:{old_msg.content}".encode()).hexdigest()
                    self.message_hashes.discard(msg_hash)
    
    def get_context(self) -> List[Dict[str, str]]:
        """获取格式化上下文"""
        return [
            {"role": msg.role, "content": msg.content}
            for msg in self.buffer
        ]
    
    def get_token_count(self) -> int:
        """获取当前 token 数"""
        return self.total_tokens
    
    def clear(self):
        """清空缓冲区"""
        self.buffer.clear()
        self.message_hashes.clear()
        self.total_tokens = 0

# 使用示例
buffer = SlidingWindowBuffer(max_tokens=16000)

buffer.add_message("system", "你是专业客服助手")
buffer.add_message("user", "我想咨询产品A")
buffer.add_message("assistant", "好的，请问有什么问题？")
buffer.add_message("user", "产品A多少钱？")

print(f"当前 token 数: {buffer.get_token_count()}")
print(f"消息数: {len(buffer.buffer)}")
print(f"上下文: {buffer.get_context()}")
```

### 分层消息管理

```python
class HierarchicalMessageBuffer:
    """
    分层消息缓冲区
    
    层级：
    1. System Layer: 系统提示词（永久保留）
    2. Core Layer: 核心上下文（有限保留）
    3. Recent Layer: 最近消息（滑动窗口）
    4. Summary Layer: 历史摘要（压缩存储）
    """
    
    def __init__(
        self,
        system_tokens: int = 4000,
        core_tokens: int = 8000,
        recent_tokens: int = 4000,
        summary_tokens: int = 2000
    ):
        self.system_buffer = SlidingWindowBuffer(
            max_tokens=system_tokens,
            keep_system=True
        )
        self.core_buffer = SlidingWindowBuffer(
            max_tokens=core_tokens,
            keep_system=False
        )
        self.recent_buffer = SlidingWindowBuffer(
            max_tokens=recent_tokens,
            keep_system=False
        )
        self.summary_buffer = SlidingWindowBuffer(
            max_tokens=summary_tokens,
            keep_system=False
        )
    
    def add_message(self, role: str, content: str, layer: str = "recent"):
        """添加消息到指定层级"""
        if layer == "system":
            self.system_buffer.add_message(role, content)
        elif layer == "core":
            self.core_buffer.add_message(role, content)
        elif layer == "summary":
            self.summary_buffer.add_message(role, content)
        else:
            self.recent_buffer.add_message(role, content)
    
    def get_combined_context(self) -> List[Dict[str, str]]:
        """获取合并的上下文"""
        context = []
        
        # 按层级顺序添加
        context.extend(self.system_buffer.get_context())
        context.extend(self.core_buffer.get_context())
        context.extend(self.summary_buffer.get_context())
        context.extend(self.recent_buffer.get_context())
        
        return context
    
    def get_token_stats(self) -> Dict:
        """获取各层级 token 统计"""
        return {
            "system": self.system_buffer.get_token_count(),
            "core": self.core_buffer.get_token_count(),
            "summary": self.summary_buffer.get_token_count(),
            "recent": self.recent_buffer.get_token_count(),
            "total": (
                self.system_buffer.get_token_count() +
                self.core_buffer.get_token_count() +
                self.summary_buffer.get_token_count() +
                self.recent_buffer.get_token_count()
            )
        }
```

## 长期记忆：语义存储与检索

### 向量存储层

```python
from typing import List, Dict, Optional, Any
from dataclasses import dataclass
from datetime import datetime
import json
import asyncio

@dataclass
class MemoryEntry:
    """记忆条目"""
    id: str
    content: str
    embedding: List[float]
    metadata: Dict[str, Any]
    importance: float  # 0-1 重要性评分
    created_at: datetime
    last_accessed: datetime
    access_count: int = 0

class VectorMemoryStore:
    """
    向量记忆存储
    
    功能：
    1. 存储记忆向量
    2. 语义检索
    3. 重要性加权
    4. 时间衰减
    """
    
    def __init__(
        self,
        embedding_model,
        vector_db_client,
        importance_weight: float = 0.3,
        recency_weight: float = 0.3,
        relevance_weight: float = 0.4
    ):
        self.embedding_model = embedding_model
        self.vector_db = vector_db_client
        self.weights = {
            "importance": importance_weight,
            "recency": recency_weight,
            "relevance": relevance_weight
        }
        
        # 内存缓存（用于高频访问）
        self.cache = {}
        self.cache_max_size = 1000
    
    async def add_memory(
        self,
        content: str,
        metadata: Dict[str, Any],
        importance: float = 0.5
    ) -> str:
        """添加记忆"""
        # 生成嵌入
        embedding = await self.embedding_model.encode(content)
        
        entry = MemoryEntry(
            id=self._generate_id(),
            content=content,
            embedding=embedding,
            metadata=metadata,
            importance=importance,
            created_at=datetime.now(),
            last_accessed=datetime.now(),
            access_count=0
        )
        
        # 存储到向量数据库
        await self.vector_db.add(
            id=entry.id,
            vector=embedding,
            payload={
                "content": content,
                "metadata": json.dumps(metadata),
                "importance": importance,
                "created_at": entry.created_at.isoformat()
            }
        )
        
        return entry.id
    
    async def retrieve(
        self,
        query: str,
        top_k: int = 5,
        time_decay: bool = True
    ) -> List[Dict]:
        """检索记忆"""
        # 生成查询嵌入
        query_embedding = await self.embedding_model.encode(query)
        
        # 向量检索
        results = await self.vector_db.search(
            query_vector=query_embedding,
            top_k=top_k * 2  # 初步获取更多
        )
        
        # 重新排序（考虑重要性、时间衰减等）
        scored_results = []
        now = datetime.now()
        
        for result in results[:top_k * 2]:
            # 基础相似度分数
            relevance_score = result.get("score", 0)
            
            # 重要性分数
            importance_score = result.get("importance", 0.5)
            
            # 时间衰减分数
            if time_decay:
                created_at = datetime.fromisoformat(result.get("created_at", now.isoformat()))
                hours_ago = (now - created_at).total_seconds() / 3600
                recency_score = max(0, 1 - hours_ago / 720)  # 30天后完全衰减
            else:
                recency_score = 1.0
            
            # 综合分数
            final_score = (
                self.weights["relevance"] * relevance_score +
                self.weights["importance"] * importance_score +
                self.weights["recency"] * recency_score
            )
            
            scored_results.append({
                "id": result["id"],
                "content": result["content"],
                "metadata": json.loads(result.get("metadata", "{}")),
                "relevance_score": relevance_score,
                "importance_score": importance_score,
                "recency_score": recency_score,
                "final_score": final_score
            })
        
        # 按综合分数排序
        scored_results.sort(key=lambda x: x["final_score"], reverse=True)
        
        return scored_results[:top_k]
    
    def _generate_id(self) -> str:
        """生成唯一ID"""
        import uuid
        return str(uuid.uuid4())

# 使用示例
class SimpleEmbeddingModel:
    """简化的嵌入模型（实际使用 OpenAI/HuggingFace）"""
    
    async def encode(self, text: str) -> List[float]:
        # 这里调用实际的嵌入模型
        import numpy as np
        return np.random.randn(1536).tolist()

# 初始化
memory_store = VectorMemoryStore(
    embedding_model=SimpleEmbeddingModel(),
    vector_db_client=None  # 实际使用时传入向量数据库客户端
)
```

### 记忆摘要与压缩

```python
import anthropic
from typing import List, Dict

class MemoryCompressor:
    """
    记忆压缩器
    
    策略：
    1. 提取关键信息
    2. 生成结构化摘要
    3. 维护记忆层次结构
    """
    
    def __init__(self, llm_client):
        self.llm = llm_client
    
    async def compress_conversation(
        self,
        messages: List[Dict[str, str]],
        target_tokens: int = 500
    ) -> str:
        """压缩对话历史为摘要"""
        
        # 构建压缩提示
        prompt = f"""请用不超过 {target_tokens} tokens 总结以下对话的关键信息：

对话内容：
{self._format_messages(messages)}

请总结：
1. 用户的主要问题和需求
2. AI 提供的重要回答和建议
3. 关键结论或决定
4. 待处理的任务或问题
5. 任何重要的上下文信息

格式要求：
- 使用简洁的中文
- 保留关键细节
- 便于后续检索和使用
"""
        
        response = await self.llm.messages.create(
            model="claude-sonnet-4-5-20250929",
            max_tokens=target_tokens,
            messages=[{"role": "user", "content": prompt}]
        )
        
        return response.content[0].text
    
    async def extract_entities(
        self,
        text: str
    ) -> List[Dict]:
        """从文本中提取实体和关系"""
        
        prompt = f"""从以下文本中提取实体和关系：

{text}

请以 JSON 格式返回：
{{
    "entities": [
        {{"name": "实体名", "type": "类型", "description": "描述"}}
    ],
    "relations": [
        {{"source": "源实体", "target": "目标实体", "relation": "关系描述"}}
    ]
}}
"""
        
        response = await self.llm.messages.create(
            model="claude-sonnet-4-5-20250929",
            max_tokens=1000,
            messages=[{"role": "user", "content": prompt}]
        )
        
        try:
            return json.loads(response.content[0].text)
        except:
            return {"entities": [], "relations": []}
    
    def _format_messages(self, messages: List[Dict[str, str]]) -> str:
        """格式化消息列表"""
        return "\n".join([
            f"{msg['role']}: {msg['content'][:200]}"
            for msg in messages
        ])
```

## 知识图谱记忆

```python
from typing import List, Dict, Set, Optional
from dataclasses import dataclass, field
from datetime import datetime
import networkx as nx

@dataclass
class Entity:
    """实体"""
    id: str
    name: str
    entity_type: str
    description: str
    properties: Dict = field(default_factory=dict)
    created_at: datetime = field(default_factory=datetime.now)

@dataclass
class Relation:
    """关系"""
    source_id: str
    target_id: str
    relation_type: str
    confidence: float = 1.0
    properties: Dict = field(default_factory=dict)

class KnowledgeGraphMemory:
    """
    知识图谱记忆系统
    
    功能：
    1. 实体和关系的存储与检索
    2. 路径推理
    3. 子图查询
    4. 动态更新
    """
    
    def __init__(self):
        # 实体存储
        self.entities: Dict[str, Entity] = {}
        
        # 关系存储
        self.relations: List[Relation] = []
        
        # 图结构（用于路径分析）
        self.graph = nx.DiGraph()
    
    def add_entity(
        self,
        name: str,
        entity_type: str,
        description: str = "",
        properties: Dict = None
    ) -> str:
        """添加实体"""
        import uuid
        entity_id = str(uuid.uuid4())
        
        entity = Entity(
            id=entity_id,
            name=name,
            entity_type=entity_type,
            description=description,
            properties=properties or {}
        )
        
        self.entities[entity_id] = entity
        self.graph.add_node(entity_id, **{
            "name": name,
            "type": entity_type
        })
        
        return entity_id
    
    def add_relation(
        self,
        source_name: str,
        target_name: str,
        relation_type: str,
        confidence: float = 1.0
    ) -> bool:
        """添加关系"""
        source_id = self._find_entity_id(source_name)
        target_id = self._find_entity_id(target_name)
        
        if not source_id or not target_id:
            return False
        
        relation = Relation(
            source_id=source_id,
            target_id=target_id,
            relation_type=relation_type,
            confidence=confidence
        )
        
        self.relations.append(relation)
        self.graph.add_edge(source_id, target_id, relation=relation_type)
        
        return True
    
    def find_path(self, source: str, target: str) -> List[str]:
        """查找两个实体之间的路径"""
        source_id = self._find_entity_id(source)
        target_id = self._find_entity_id(target)
        
        if not source_id or not target_id:
            return []
        
        try:
            path = nx.shortest_path(self.graph, source_id, target_id)
            return [
                self.entities[node_id].name
                for node_id in path
                if node_id in self.entities
            ]
        except nx.NetworkXNoPath:
            return []
    
    def get_related_entities(
        self,
        entity_name: str,
        relation_type: str = None,
        direction: str = "out"  # out: 出边, in: 入边, both: 双向
    ) -> List[Dict]:
        """获取相关实体"""
        entity_id = self._find_entity_id(entity_name)
        if not entity_id:
            return []
        
        related = []
        
        for relation in self.relations:
            match = False
            
            if direction in ["out", "both"]:
                if relation.source_id == entity_id:
                    if not relation_type or relation.relation_type == relation_type:
                        match = True
                        target = self.entities.get(relation.target_id)
                        if target:
                            related.append({
                                "name": target.name,
                                "type": target.entity_type,
                                "relation": relation.relation_type,
                                "confidence": relation.confidence
                            })
            
            if direction in ["in", "both"]:
                if relation.target_id == entity_id:
                    if not relation_type or relation.relation_type == relation_type:
                        match = True
                        source = self.entities.get(relation.source_id)
                        if source:
                            related.append({
                                "name": source.name,
                                "type": source.entity_type,
                                "relation": f"反向:{relation.relation_type}",
                                "confidence": relation.confidence
                            })
        
        return related
    
    def _find_entity_id(self, name: str) -> Optional[str]:
        """根据名称查找实体ID"""
        for entity_id, entity in self.entities.items():
            if entity.name == name:
                return entity_id
        return None
    
    def export_to_cytoscape(self) -> Dict:
        """导出为 Cytoscape.js 格式"""
        nodes = []
        for entity_id, entity in self.entities.items():
            nodes.append({
                "data": {
                    "id": entity_id,
                    "label": entity.name,
                    "type": entity.entity_type
                }
            })
        
        edges = []
        for relation in self.relations:
            edges.append({
                "data": {
                    "source": relation.source_id,
                    "target": relation.target_id,
                    "relation": relation.relation_type
                }
            })
        
        return {"elements": {"nodes": nodes, "edges": edges}}

# 使用示例
kg = KnowledgeGraphMemory()

# 添加实体
kg.add_entity("张三", "PERSON", "用户张三", {"age": 30, "city": "北京"})
kg.add_entity("产品A", "PRODUCT", "公司主打产品")
kg.add_entity("北京分公司", "ORG", "位于北京的分公司")

# 添加关系
kg.add_relation("张三", "产品A", "购买")
kg.add_relation("张三", "北京分公司", "位于")
kg.add_relation("北京分公司", "产品A", "销售")

# 查询
path = kg.find_path("张三", "产品A")
print(f"路径: {' -> '.join(path)}")

related = kg.get_related_entities("张三", direction="out")
print(f"相关实体: {related}")
```

## 综合记忆系统架构

```python
class UnifiedMemorySystem:
    """
    统一记忆系统
    
    整合：
    1. 短期记忆（滑动窗口）
    2. 长期记忆（向量存储）
    3. 知识图谱
    4. 记忆摘要
    """
    
    def __init__(
        self,
        llm_client,
        embedding_model,
        vector_db_client,
        config: Dict = None
    ):
        self.config = config or {}
        
        # 短期记忆
        self.short_term = HierarchicalMessageBuffer(
            system_tokens=self.config.get("system_tokens", 4000),
            core_tokens=self.config.get("core_tokens", 8000),
            recent_tokens=self.config.get("recent_tokens", 4000),
            summary_tokens=self.config.get("summary_tokens", 2000)
        )
        
        # 长期记忆
        self.long_term = VectorMemoryStore(
            embedding_model=embedding_model,
            vector_db_client=vector_db_client
        )
        
        # 知识图谱
        self.knowledge_graph = KnowledgeGraphMemory()
        
        # 记忆压缩器
        self.compressor = MemoryCompressor(llm_client)
        
        # LLM 客户端
        self.llm = llm_client
    
    async def remember_interaction(
        self,
        user_message: str,
        assistant_message: str,
        metadata: Dict = None
    ):
        """记忆一次交互"""
        # 1. 添加到短期记忆
        self.short_term.add_message("user", user_message, layer="recent")
        self.short_term.add_message("assistant", assistant_message, layer="recent")
        
        # 2. 提取并存储关键信息
        entities = await self.compressor.extract_entities(
            f"{user_message} {assistant_message}"
        )
        
        # 添加到知识图谱
        for entity in entities.get("entities", []):
            self.knowledge_graph.add_entity(
                name=entity["name"],
                entity_type=entity["type"],
                description=entity.get("description", "")
            )
        
        for relation in entities.get("relations", []):
            self.knowledge_graph.add_relation(
                source_name=relation["source"],
                target_name=relation["target"],
                relation_type=relation["relation"]
            )
        
        # 3. 定期摘要长期存储
        if self._should_summarize():
            summary = await self.compressor.compress_conversation(
                self.short_term.recent_buffer.get_context()
            )
            
            await self.long_term.add_memory(
                content=summary,
                metadata={
                    "type": "conversation_summary",
                    "timestamp": datetime.now().isoformat()
                },
                importance=0.7
            )
    
    async def retrieve_context(
        self,
        query: str,
        max_context_tokens: int = 16000
    ) -> List[Dict[str, str]]:
        """检索相关上下文"""
        context_parts = []
        current_tokens = 0
        
        # 1. 短期记忆（最相关，但有限）
        short_context = self.short_term.get_combined_context()
        short_tokens = sum(
            len(msg["content"].split()) for msg in short_context
        )
        
        if current_tokens + short_tokens <= max_context_tokens:
            context_parts.extend(short_context)
            current_tokens += short_tokens
        
        # 2. 从长期记忆检索
        long_memories = await self.long_term.retrieve(query, top_k=3)
        
        for memory in long_memories:
            mem_tokens = len(memory["content"].split())
            if current_tokens + mem_tokens <= max_context_tokens:
                context_parts.append({
                    "role": "system",
                    "content": f"[相关记忆] {memory['content']}"
                })
                current_tokens += mem_tokens
        
        # 3. 从知识图谱检索相关实体
        related = self.knowledge_graph.get_related_entities(query)
        if related and current_tokens < max_context_tokens:
            kg_context = "\n".join([
                f"- {e['name']} ({e['type']}): {e['relation']}"
                for e in related[:5]
            ])
            context_parts.append({
                "role": "system",
                "content": f"[相关知识]\n{kg_context}"
            })
        
        return context_parts
    
    def _should_summarize(self) -> bool:
        """判断是否应该生成摘要"""
        # 基于消息数量或 token 数判断
        recent_count = len(self.short_term.recent_buffer.buffer)
        return recent_count >= 20  # 每20条消息摘要一次
    
    def get_memory_stats(self) -> Dict:
        """获取记忆系统统计"""
        return {
            "short_term": self.short_term.get_token_stats(),
            "long_term_entities": len(self.knowledge_graph.entities),
            "long_term_relations": len(self.knowledge_graph.relations),
        }

# 使用示例
async def main():
    # 初始化（需要实际的客户端）
    # memory = UnifiedMemorySystem(llm, embedding, vector_db)
    
    # 模拟交互
    # await memory.remember_interaction(
    #     "我想买产品A",
    #     "好的，产品A正在促销中，原价999，现在只要799",
    #     {"product": "A", "price": 799}
    # )
    
    # 检索上下文
    # context = await memory.retrieve_context("用户想买什么产品？")
    
    pass

# asyncio.run(main())
```

## 性能优化与最佳实践

### 1. 记忆索引策略

```python
class MemoryIndexer:
    """记忆索引器"""
    
    def __init__(self, memory_store: VectorMemoryStore):
        self.store = memory_store
    
    async def build_indexes(self, batch_size: int = 100):
        """批量构建索引"""
        # 获取所有未索引的记忆
        unindexed = await self._get_unindexed_memories()
        
        for i in range(0, len(unindexed), batch_size):
            batch = unindexed[i:i + batch_size]
            
            # 批量生成嵌入
            texts = [m["content"] for m in batch]
            embeddings = await self.store.embedding_model.encode_batch(texts)
            
            # 批量存储
            for memory, embedding in zip(batch, embeddings):
                await self.store.vector_db.add(
                    id=memory["id"],
                    vector=embedding,
                    payload=memory
                )
            
            # 标记为已索引
            await self._mark_indexed([m["id"] for m in batch])
    
    async def _get_unindexed_memories(self) -> List[Dict]:
        """获取未索引的记忆"""
        # 实现从数据库查询未索引的记忆
        pass
    
    async def _mark_indexed(self, ids: List[str]):
        """标记为已索引"""
        # 实现更新数据库状态
        pass
```

### 2. 记忆失效策略

```python
class MemoryEvictionPolicy:
    """记忆失效策略"""
    
    def __init__(self, max_memories: int = 10000):
        self.max_memories = max_memories
        self.access_times = {}  # memory_id -> last_access_time
    
    def should_evict(self, memory_id: str) -> bool:
        """判断是否应该淘汰"""
        if len(self.access_times) < self.max_memories:
            return False
        
        # 淘汰最久未访问的
        if memory_id == min(self.access_times.keys(), key=self.access_times.get):
            return True
        
        return False
    
    def record_access(self, memory_id: str):
        """记录访问"""
        self.access_times[memory_id] = time.time()
    
    def remove(self, memory_id: str):
        """移除记录"""
        self.access_times.pop(memory_id, None)
```

### 3. 监控指标

```python
class MemoryMetrics:
    """记忆系统指标"""
    
    def __init__(self):
        self.metrics = {
            "short_term_hits": 0,
            "short_term_misses": 0,
            "long_term_hits": 0,
            "long_term_misses": 0,
            "kg_queries": 0,
            "compression_count": 0,
            "eviction_count": 0,
        }
    
    def record_short_term_hit(self):
        self.metrics["short_term_hits"] += 1
    
    def record_short_term_miss(self):
        self.metrics["short_term_misses"] += 1
    
    def get_hit_rates(self) -> Dict:
        """获取命中率"""
        total_st = self.metrics["short_term_hits"] + self.metrics["short_term_misses"]
        total_lt = self.metrics["long_term_hits"] + self.metrics["long_term_misses"]
        
        return {
            "short_term_hit_rate": (
                self.metrics["short_term_hits"] / total_st
                if total_st > 0 else 0
            ),
            "long_term_hit_rate": (
                self.metrics["long_term_hits"] / total_lt
                if total_lt > 0 else 0
            )
        }
```

## 结论

AI Agent 内存体系的设计是一个系统工程，需要综合考虑：

1. **分层架构**：短期记忆（滑动窗口）+ 长期记忆（向量存储）+ 知识图谱
2. **自动压缩**：定期将短期记忆摘要为长期存储
3. **语义检索**：利用向量相似度快速检索相关记忆
4. **知识图谱**：支持复杂的关系推理和实体关联
5. **性能优化**：缓存、索引、淘汰策略

通过合理的内存体系设计，Agent 能够：
- 记住用户的长期偏好和历史交互
- 在当前任务中有效利用上下文信息
- 持续学习和积累知识
- 实现真正的个性化智能

## 参考资源

- [MemGPT 论文](https://arxiv.org/abs/2310.08560)
- [RAG 记忆系统综述](https://arxiv.org/abs/2312.10921)
- [LangGraph Memory](https://python.langchain.com/docs/langgraph/concepts/memory/)
- [OpenAI Assistants Memory](https://platform.openai.com/docs/assistants/tools/knowledge-retrieval)
