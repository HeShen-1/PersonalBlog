---
title: "LlamaIndex 2026技术全景：从RAG框架到企业级自治Agent"
date: 2026-06-22
description: "LlamaIndex战略转型深度解读：事件驱动Workflows API取代静态DAG、长时间运行文档Agent、混合检索(稀疏+稠密RRF)、LlamaParse 500M+页处理、14种索引类型与四层评估体系。"
tags: ["LlamaIndex","RAG","Agent","Python","文档处理"]
category: "人工智能"
type: note
draft: false
cover: "/image/covers/llamaindex-2026-complete-guide.svg"
---
## 战略转型

LlamaIndex在2025-2026年完成了一次根本性的身份转变——**不再是"一个RAG框架"**，而是重新定位为**"Agentic Document Processing Platform"**（代理式文档处理平台）。

CEO Jerry Liu："我们的当前使命是提供核心基础设施，实现知识工作的自动化。"

**95%的LlamaIndex代码现在由AI生成**——这是一个由AI编码Agent构建的AI框架。

## Workflows API：核心架构变革

2026年最重要的技术变化——用**事件驱动的Workflows API**替代旧的静态DAG（Query Pipelines）模型：

| 特性 | 旧模型 | 新Workflows API |
|------|--------|-----------------|
| 组合方式 | 静态DAG管道 | Typed Events + Pub-Sub步骤 |
| 循环 | 不支持 | ✅ 原生支持 |
| 分支 | 硬编码 | 按事件类型自动路由 |
| 错误处理 | 外部 | 内建timeout、retry、circuit-breaking |
| 可观测性 | DIY日志 | 每个事件 = 一个OpenTelemetry Span |

### 最小RAG Workflow

```python
from llama_index.core.workflow import Workflow, StartEvent, StopEvent, step

class RetrievedEvent(Event):
    query: str
    nodes: list

class SimpleRAG(Workflow):
    @step
    async def retrieve(self, ev: StartEvent) -> RetrievedEvent:
        documents = SimpleDirectoryReader("./data").load_data()
        index = VectorStoreIndex.from_documents(documents)
        nodes = index.as_retriever(similarity_top_k=4).retrieve(ev.query)
        return RetrievedEvent(query=ev.query, nodes=nodes)

    @step
    async def generate(self, ev: RetrievedEvent) -> StopEvent:
        context = "\n\n".join([n.get_content() for n in ev.nodes])
        resp = await llm.acomplete(f"Context:\n{context}\n\nQ: {ev.query}")
        return StopEvent(result=str(resp))
```

## 长时间运行的文档Agent

2026年引入**Long-Horizon Agents**——可以自主运行**数小时甚至数周**：

- **持久化任务队列**：把复杂任务分解为子任务、持久化、支持断点续传
- **多Agent协作**：Parse Agent → Analyze Agent → Review Agent
- **自校正循环**：自动忠实度评估 → 触发二次检索 → 重新生成

```python
class SelfCorrectingRAG(Workflow):
    @step
    async def generate_with_verification(self, ev: RetrieveEvent) -> StopEvent:
        response = await self.generate(ev.nodes)
        evaluator = FaithfulnessEvaluator()
        
        if not evaluator.evaluate(response=response).passing:
            new_nodes = await self.secondary_retrieve(response)
            response = await self.generate(new_nodes)
        
        return StopEvent(result=response)
```

## 混合检索：稀疏+稠密融合

2026年的新标准——解决纯向量搜索的"遗漏召回"问题：

```python
vector_store = QdrantVectorStore(
    "hybrid_index",
    enable_hybrid=True,
    fastembed_sparse_model="prithvida/Splade_PP_en_v1"
)

query_engine = index.as_query_engine(
    similarity_top_k=5,       # Dense top-5
    sparse_top_k=12,          # Sparse top-12
    vector_store_query_mode="hybrid"  # RRF融合
)
```

完整的检索后处理链：SimilarityPostprocessor → KeywordNodePostprocessor → SentenceEmbeddingOptimizer → 交叉编码器Rerank。

## LlamaParse：500M+页文档处理

| 组件 | 功能 |
|------|------|
| **LlamaParse** | 核心OCR——传统OCR + CV布局检测 + LLM推理处理表格/图表/多栏 |
| **LlamaExtract** | 自定义Schema的结构化数据提取 |
| **LlamaClassify** | 快速文档分类/路由 |
| **LlamaSplit** | 智能文档拆分 |
| **LlamaSheets** | 混乱的电子表格 → 干净的Parquet |

## llama-deploy：生产运行时

```python
from llama_deploy import deploy_workflow, ControlPlaneConfig

await deploy_workflow(
    workflow=SimpleRAG(timeout=60),
    workflow_config=WorkflowServiceConfig(service_name="simple_rag"),
    control_plane_config=ControlPlaneConfig(),
)
```

**关键优势**：完全相同的Workflow代码在开发时进程内运行，生产时跨节点分布式运行——零重写。

## 14种索引类型

| 索引 | 最佳场景 |
|------|----------|
| `VectorStoreIndex` | 通用语义搜索 |
| `KnowledgeGraphIndex` | 多跳实体关系推理 |
| `PropertyGraphIndex` | 复杂图查询（2026新增） |
| `SummaryIndex` | 文档摘要 |
| `TreeIndex` | 层级数据 |
| **综合索引** | `RouterQueryEngine` 自动选索引 |

## 四层评估体系

| 层 | 指标 |
|----|------|
| **检索** | Recall@k, MRR, ContextRelevance, ChunkAttribution |
| **查询管道** | Router准确率, 分解质量, 分支级ContextRelevance |
| **合成器** | Groundedness, ContextAdherence, Completeness, AnswerRefusal |
| **Agent** | EvaluateFunctionCalling, TaskCompletion, 每步Groundedness |

## 2024 vs 2026速览

| 维度 | 2024 | 2026 |
|------|------|------|
| 架构 | 静态DAG | 事件驱动Workflows |
| Agent时长 | 分钟级 | 小时/周级 |
| 部署 | 单节点 | llama-deploy分布式 |
| 检索 | 纯向量 | 稀疏+稠密RRF融合 |
| 多模态 | 基础文本+图片 | 文本+图片+音频+视频 |
| 幻觉控制 | 无内建 | 自校正检索循环 |
| 可观测 | 基本日志 | OpenTelemetry原生span附加eval |
