---
title: "AI应用数据库架构设计：向量库、关系库与缓存的协同之道"
date: 2026-06-22
description: "三种AI数据存储方案(大一统PG/独立向量DB/双PG混合)的决策矩阵、Redis三层缓存设计(查询结果/会话上下文/速率限制)、双向量表并存的踩坑与统一抽象层解法。"
tags: ["数据库","架构设计","Redis","PostgreSQL","AI"]
category: "数据库"
type: note
draft: false
cover: "/image/covers/ai-app-database-architecture.svg"
---
## AI应用的数据库全景

一个典型的AI应用（如RAG系统）通常涉及三种数据存储需求：

```
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  向量数据     │  │  业务数据     │  │  缓存/会话    │
│  (embeddings) │  │  (users,     │  │  (Redis)      │
│              │  │   documents, │  │              │
│  语义搜索     │  │   metadata)  │  │  响应缓存     │
│              │  │              │  │  速率限制     │
└──────────────┘  └──────────────┘  └──────────────┘
```

关键设计问题：**这三种数据是放在一个PostgreSQL实例中，还是拆分成独立的存储？**

## 方案一：PostgreSQL大一统

```sql
-- 一张表搞定所有
CREATE TABLE documents (
    id UUID PRIMARY KEY,
    content TEXT,
    metadata JSONB,
    embedding vector(1536),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 向量 + 全文 + 元数据过滤，一条SQL
SELECT content FROM documents
WHERE metadata->>'category' = 'legal'
  AND embedding <=> query_vec < 0.3
ORDER BY embedding <=> query_vec
LIMIT 10;
```

**优势**：简单、无网络跳转、事务一致性
**劣势**：向量搜索吃内存时拖慢OLTP查询

## 方案二：向量DB独立

```
PostgreSQL（业务数据）←→ 专用向量DB（embeddings）
```

**优势**：各自优化、独立扩缩容
**劣势**：跨系统查询复杂、数据一致性挑战

## 方案三：双PG实例（混合架构）

```
PG-OLTP (业务数据) ←dblink→ PG-Vector (embeddings)
```

**优势**：同一SQL方言、工具链一致
**劣势**：运维两套PG

## 决策矩阵

| 条件 | 推荐方案 |
|------|----------|
| 向量 <100万 + 团队小 | 方案一（一个PG搞定） |
| 向量 100万-5000万 | 方案三（PG-Vector独立实例） |
| 向量 >5000万 | 方案二（专用向量DB） |
| 严格延迟要求(<10ms p99) | 方案二（专用向量DB） |
| 需要复杂元数据过滤 | 方案一或三（PG的SQL能力） |

## Redis缓存层设计

### 模式1：查询结果缓存

```python
# 相同的语义查询，缓存结果
cache_key = f"search:{hashlib.md5(query.encode()).hexdigest()}"
cached = redis.get(cache_key)
if cached:
    return json.loads(cached)

results = vector_search(query)
redis.setex(cache_key, 3600, json.dumps(results))  # 1小时过期
return results
```

实测：某团队报告**40%的请求被去重**（用户反复问相同或高度相似的问题）。

### 模式2：会话级上下文缓存

```python
# 存储对话历史和当前上下文
session_key = f"session:{user_id}"
redis.hset(session_key, "history", json.dumps(messages))
redis.hset(session_key, "context", json.dumps(current_context))
redis.expire(session_key, 1800)  # 30分钟过期
```

### 模式3：速率限制

```python
# 基于Redis的滑动窗口限流
rate_key = f"rate:{user_id}:{datetime.now().strftime('%Y%m%d%H%M')}"
count = redis.incr(rate_key)
redis.expire(rate_key, 60)
if count > 100:
    raise RateLimitExceeded()
```

## 双向量表的踩坑与解法

这是[实际项目中](/posts/vector-database-management-in-ai-projects)遇到的一个典型案例：

### 问题

同时使用Spring AI和LangChain4j两个框架，它们在同一个PG数据库中分别创建了自己的向量表：

```
pg_vector_store_spring_ai  (Spring AI 创建)
pg_vector_store_lc4j       (LangChain4j 创建)
```

两个框架的工具调用分别写入不同的表，导致跨工具查询时**向量数据不一致**——Agent在框架A中写入的向量，框架B查询不到。

### 解法

```sql
-- 统一视图
CREATE VIEW unified_embeddings AS
SELECT id, content, metadata, embedding, 'spring_ai' AS source
FROM pg_vector_store_spring_ai
UNION ALL
SELECT id, content, metadata, embedding, 'langchain4j' AS source
FROM pg_vector_store_lc4j;

-- 应用层统一抽象
public interface UnifiedVectorStore {
    List<Document> similaritySearch(String query, int k);
    void add(List<Document> documents);
    void delete(List<String> ids);
}
```

## 架构最佳实践总结

1. **从简单开始**：一个PG + pgvector足够支撑到100万向量
2. **尽早接入缓存**：Redis层可以节省30-50%的向量搜索成本
3. **监控内存**：当PG的 `cache_hit_ratio < 99%` 时考虑拆分
4. **统一抽象层**：代码不直接依赖特定向量库，通过接口隔离
5. **数据生命周期**：向量不比业务数据更需要永久存储，设计TTL策略
