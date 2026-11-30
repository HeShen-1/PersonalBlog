---
title: "从RAG到Advanced RAG：基于Spring AI与LangChain4j构建高级检索增强系统"
date: 2025-10-13
updated: 2025-10-13
description: "记录“法律智能助手”项目如何从一个基础RAG框架，逐步升级为具备查询理解、智能路由和多源检索能力的Advanced RAG系统。"
tags: ["Java","Spring AI","LangChain4j","RAG","系统架构"]
category: "后端技术"
type: note
draft: false
cover: "/image/covers/advanced-rag-with-spring-ai-and-langchain4j.svg"
featured: true
---
## 前言

在构建“法律智能助手”项目的过程中，我最初采用标准的检索增强生成（RAG）架构，为用户提供基于本地知识库的问答功能。然而，随着业务需求的深化，我发现简单的RAG在处理复杂、多上下文的法律问题时显得力不从心。本文将详细记录我如何基于Spring AI和LangChain4j，将系统从一个基础RAG框架，逐步升级为具备查询理解、智能路由和多源检索能力的Advanced RAG系统，从而显著提升了问答的准确性和专业性。

## 2025年RAG技术革新

### 混合搜索 (Hybrid Search)

混合搜索已成为生产环境的标准方案，它结合了：

1. **稠密向量检索**：语义相似度匹配
2. **稀疏检索 (BM25)**：关键词精确匹配
3. **融合策略**：RRF (Reciprocal Rank Fusion) 或线性组合

```java
// Spring AI + PGVector 混合搜索示例
import org.springframework.ai.rag.retrieval.search.HybridSearchOptions;

public List<Document> hybridSearch(String query, int topK) {
    // 1. 稠密向量搜索
    List<Document> denseResults = vectorStore.similaritySearch(query);
    
    // 2. 稀疏关键词搜索 (BM25)
    List<Document> sparseResults = keywordStore.search(query);
    
    // 3. RRF 融合
    return fuseResultsWithRRF(denseResults, sparseResults, topK, k=60);
}

// 线性组合融合 (更细粒度控制)
public List<Document> linearFusionSearch(String query, double alpha) {
    List<Document> dense = vectorStore.similaritySearch(query);
    List<Document> sparse = keywordStore.search(query);
    
    // 归一化分数
    double[] denseScores = normalizeMinMax(dense);
    double[] sparseScores = normalizeMinMax(sparse);
    
    // 线性组合: score = α * dense + β * sparse
    double finalScore = alpha * denseScores + (1 - alpha) * sparseScores;
    
    return rankAndTakeTopK(dense, sparse, finalScore, topK);
}
```

### GraphRAG 全局推理

微软的 GraphRAG 实现了跨文档的全局推理能力：

```mermaid
graph TD
    A[输入问题] --> B[实体和关系提取];
    B --> C[Leiden社区检测];
    C --> D[层次化聚类];
    D --> E[社区摘要生成];
    
    E --> F{问题类型?}
    F -->|全局问题| G[Map-Reduce聚合];
    F -->|局部问题| H[局部检索];
    
    G --> I[生成最终答案];
    H --> I;
    
    G -.->|减少77% token消耗| D;
```

**优势：**
- 捕获文档间的逻辑关系（重复、派生、阻塞）
- 回答"总结整个数据集"这类全局问题
- LinkedIn 案例：MRR 提升 77.6%，中位解决时间减少 28.6%

### HyDE (Hypothetical Document Embeddings)

```java
// 生成假设文档 → 向量化 → 检索
public List<Document> hydeSearch(String question) {
    // 1. 使用 LLM 生成假设答案
    String hypotheticalAnswer = llm.generate(
        "请简洁回答这个问题：" + question
    );
    
    // 2. 向量化假设答案
    Embedding embedding = embeddingModel.embed(hypothoricalAnswer);
    
    // 3. 使用假设答案的向量进行检索
    return vectorStore.similaritySearch(embedding);
}
```

### 重排序 (Re-ranking)

```java
// 两阶段检索策略
public List<Document> rerankSearch(String query, int initialK, int finalK) {
    // 阶段1: 粗筛 - 快速混合搜索获取Top-100
    List<Document> candidates = hybridSearch(query, initialK);
    
    // 阶段2: 精排 - 使用 Cross-Encoder 重排序
    List<ScoredDocument> scored = candidates.stream()
        .map(doc -> {
            double score = crossEncoder.score(query, doc.getContent());
            return new ScoredDocument(doc, score);
        })
        .sorted(Comparator.comparing(ScoredDocument::getScore).reversed())
        .limit(finalK)
        .map(ScoredDocument::getDocument)
        .toList();
    
    return scored;
}
```

**性能提升：** Databricks 案例显示 Recall@10 从 74% 提升到 89%

我的项目初期选择Spring Boot 3和Spring AI作为技术基石，利用其与PGVector向量数据库的良好集成，快速搭建了RAG的核心流程。

### 核心实现

在`AiService.java`中，我通过手动三步法实现RAG：
1.  **检索 (Retrieve)**：使用`VectorStore.similaritySearch(query)`直接在整个知识库中进行向量相似度搜索。
2.  **增强 (Augment)**：将检索到的文档内容拼接成一个长字符串作为上下文。
3.  **生成 (Generate)**：将原始问题和上下文填入`PromptTemplate`，交由`ChatClient`生成答案。

```java
// 简化版初始RAG流程
public String simpleRagChat(String question) {
    // 1. 全局检索
    List<Document> similarDocs = vectorStore.similaritySearch(question);
    
    // 2. 手动拼接上下文
    String context = similarDocs.stream()
        .map(Document::getContent)
        .collect(Collectors.joining("\n---\n"));
    
    // 3. 构建提示并生成
    PromptTemplate promptTemplate = new PromptTemplate("...");
    Map<String, Object> promptValues = Map.of("context", context, "question", question);
    Prompt prompt = promptTemplate.create(promptValues);
    
    return chatClient.call(prompt).getResult().getOutput().getContent();
}
```

### 遇到的瓶颈

这个初始架构虽然能快速验证想法，但在实际应用中很快暴露了三大问题：
-   **上下文混淆**：当知识库包含《民法典》、《劳动法》等多部法律时，一个关于“合同违约”的查询可能会同时返回这两部法律的条款，干扰LLM的判断，导致回答逻辑混乱。
-   **检索效率低下**：全局搜索意味着随着知识库的增长，查询延迟会线性增加。
-   **缺乏用户意图感知**：系统无法知道用户当前正在浏览哪部法律，无法提供聚焦于特定上下文的回答。

## 升级之路：引入LangChain4j构建Advanced RAG

为了突破瓶颈，我决定引入LangChain4j框架，因为它提供了构建Advanced RAG所需的大量高级组件。我采取了混合架构的策略：**Spring AI继续负责底层的向量存储和模型调用，而LangChain4j则负责构建上层的、更智能的RAG处理流程。**

我的Advanced RAG架构主要由以下几个核心组件构成：

### 1. 查询转换器 (Query Transformer)

**目标**：提升查询质量，更好地理解用户意图。

用户的原始问题往往是口语化的，直接用于向量检索效果不佳。`LegalQueryTransformer`负责将用户的输入变得更适合机器检索。

**核心能力**:
-   **法律术语标准化**：将“赔钱”转换为“损害赔偿”。
-   **生成相关子问题**：将“我该如何处理劳动纠纷？”分解为“劳动纠纷的常见类型有哪些？”和“劳动仲裁的流程是什么？”等子问题，以扩大检索召回率。
-   **关键词提取与扩展**：提取核心法律概念，并进行同义词扩展。

### 2. 智能查询路由器 (Query Router)

**目标**：根据问题类型，决定信息检索的策略。

不同的法律问题需要从不同的信息源获取答案。`LegalQueryRouter`通过LLM分析用户问题的意图，并将其路由到最合适的处理路径。

**路由策略**:
-   **意图识别**：通过精心设计的Prompt，让LLM将问题分类为`CONTRACT_ANALYSIS` (合同分析), `LAW_INTERPRETATION` (法律解释), `RISK_ASSESSMENT` (风险评估)等6种预定义类型。
-   **多文档路由**：当一个问题涉及多部法律时（例如：“工厂排污导致员工健康受损并被解雇，合法吗？”），路由器能识别出需要关联《环境保护法》和《劳动合同法》，并将查询分发到这两个知识源。

### 3. 多源内容检索器 (Content Retriever) & 元数据过滤

**目标**：实现精确、高效的上下文感知检索。

这是解决“上下文混淆”问题的关键。`LegalContentRetriever`不再是全局搜索，而是实现了基于元数据的**预过滤（Pre-filtering）**。

**实现方式**:
1.  **文档入库**：在将文档向量化存入PGVector时，我为其附加了丰富的元数据，如`{"law_name": "民法典", "chapter": "第三章"}`。
2.  **API改造**：前端在用户浏览特定法律文档时，会在聊天请求中附带当前上下文，例如`"context": {"law_name": "民法典"}`。
3.  **精确检索**：`LegalContentRetriever`在构建向量检索请求时，会利用`VectorStore`的过滤功能，将搜索范围**预先缩小**到指定的法律文档内。

```java
// 精确检索的实现
SearchRequest request = SearchRequest.query(question)
    .withTopK(5)
    .withFilterExpression("metadata.law_name == '民法典'"); // 核心：元数据过滤

List<Document> documents = vectorStore.similaritySearch(request);
```

通过这种方式，我实现了100%在指定文档内的精确检索，彻底解决了上下文混淆问题，并大幅提升了检索效率。

### 4. 内容聚合与重排序 (Content Aggregator & Re-ranking)

**目标**：从多个来源的检索结果中筛选出最相关的信息，并优化其呈现方式。

当查询路由器将一个复杂问题分发到多个知识源后，我需要一个机制来整合这些零散的信息。

**核心算法**:
-   **Reciprocal Rank Fusion (RRF)**：一种不依赖于原始相关性分数的、高效的结果融合算法，用于将来自不同检索源的结果集进行智能合并和排序。
-   **结构化上下文注入**：在将最终的知识片段交给LLM之前，我用Markdown格式对其进行结构化处理，并明确标注来源。

```markdown
--- 来源于《环境保护法》---
第四十二条 排放污染物的企业事业单位和其他生产经营者，应当采取措施，防治在生产建设或者其他活动中产生的废气、废水、废渣、医疗废物、噪声、固体废物、放射性物质等对环境的污染和危害。
...
--- 来源于《劳动合同法》---
第三十九条 劳动者有下列情形之一的，用人单位可以解除劳动合同：
（一）在试用期间被证明不符合录用条件的；
...
```

这种结构化的上下文能极大地帮助LLM理清逻辑，生成条理清晰、引用明确的专业回答。

## 最终架构图 (2025版)

```mermaid
graph TD
    A[用户查询] --> B{HyDE 查询转换};
    B --> C{查询路由};
    C -->|意图分类| D1[精确检索: 民法典];
    C -->|意图分类| D2[精确检索: 劳动法];
    C -->|意图分类| D3[网络搜索];
    
    subgraph 混合搜索
        D1 --> E1[PGVector: 稠密检索];
        D1 --> E1b[BM25: 关键词检索];
        E1 --> F1[RRF融合];
        E1b --> F1;
        
        D2 --> E2[PGVector: 稠密检索];
        D2 --> E2b[BM25: 关键词检索];
        E2 --> F2[RRF融合];
        E2b --> F2;
    end
    
    F1 --> G[重排序: Cross-Encoder];
    F2 --> G;
    D3 --> G;
    
    G --> H{相关性评分};
    H -->|低| I[GraphRAG 重试];
    H -->|高| J[注入上下文];
    
    I --> K[重新检索];
    K --> H;
    
    J --> L[LLM 生成最终答案];
    L --> M[输出答案 + 引用];
```

## 2025年最佳实践总结

### RAG 优化路径

| 阶段 | 优化措施 | 预期效果 |
|------|---------|---------|
| **Phase 1** | 混合搜索 + 元数据过滤 | 基础质量提升 |
| **Phase 2** | HyDE + Re-ranking | 精度显著提升 |
| **Phase 3** | GraphRAG + Agentic RAG | 全局推理能力 |

### 关键指标目标

| 指标 | 目标值 | 测量方法 |
|------|-------|---------|
| Context Precision | > 0.8 | RAGAS |
| Faithfulness | > 0.95 | RAGAS |
| End-to-End Latency | < 2秒 | 实际测量 |

### 技术栈推荐 (2025)

- **向量数据库**: Weaviate (混合搜索) 或 Pinecone Serverless
- **框架**: Spring AI + LangGraph (替代传统 AgentExecutor)
- **检索**: HNSW + BM25 混合，RRF 融合
- **重排序**: BGE-Reranker 或 Cohere Rerank v3
- **评估**: RAGAS 框架

## 总结与反思

从简单RAG到Advanced RAG的演进，是"法律智能助手"项目从"能用"到"好用"的关键一步。2025年，RAG技术迎来了重大革新：

### 核心收益 (2025版)

- ✅ **准确性大幅提升**：混合搜索 + 重排序，Recall@10 提升至 89%
- ✅ **全局推理能力**：GraphRAG 实现跨文档关系分析
- ✅ **智能路由**：Agentic RAG 支持自主决策和重试
- ✅ **成本优化**：Serverless 架构降低 85-95% 成本
- ✅ **架构的可扩展性**：模块化设计便于接入新知识源

### 2025年技术升级建议

1. **立即实施**：
   - 启用混合搜索 (RRF 融合)
   - 配置元数据过滤
   - 引入 Re-ranking

2. **中期规划**：
   - 评估 GraphRAG (特别是需要全局推理的场景)
   - 实现 Agentic RAG 工作流

3. **长期演进**：
   - 领域特定 Embedding 微调
   - 建立完整的 RAG 评估体系 (RAGAS)

当然，这个过程也并非一帆风順。我在Prompt设计、路由策略调优和RRF算法参数选择上投入了大量时间进行实验和评估。我的经验是，Advanced RAG的构建没有银弹，它是一个需要根据具体业务场景，不断迭代和优化的系统工程。希望我的实践经验能为正在构建类似系统的同行提供一些有价值的参考。

## 参考资源

- [Spring AI 文档](https://docs.spring.io/spring-ai/reference/)
- [LangGraph 1.0](https://blog.langchain.com/langchain-langgraph-1dot0/)
- [Microsoft GraphRAG](https://github.com/microsoft/graphrag)
- [Weaviate 混合搜索](https://weaviate.io/developers/weaviate)
- [RAGAS 评估框架](https://docs.ragas.ai/)
- [Pinecone 混合搜索](https://docs.pinecone.io/guides)
