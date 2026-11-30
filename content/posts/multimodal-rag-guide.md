---
title: "多模态 RAG 技术全景：从文本到图像的检索增强生成"
date: 2025-01-22
description: "多模态 RAG 通过融合不同模态的检索和理解能力，为 AI 系统提供了更全面的知识访问能力。深入探讨多模态 RAG 的技术架构、核心算法、实现方案和最佳实践。"
tags: ["AI","RAG","Multimodal","多模态","Vision"]
category: "人工智能"
type: note
draft: false
cover: "/image/covers/multimodal-rag-guide.svg"
---
## 前言

传统的 RAG 系统主要处理文本数据，但现实世界的信息是多元的——文档中包含表格、图表、截图、照片等多种模态的内容。多模态 RAG（Multimodal RAG）通过融合不同模态的检索和理解能力，为 AI 系统提供了更全面的知识访问能力。

本文将深入探讨多模态 RAG 的技术架构、核心算法、实现方案和最佳实践。

## 多模态 RAG 概述

### 为什么需要多模态 RAG？

```mermaid
graph LR
    Q[用户问题<br/>分析这份财报的收入趋势]
    
    subgraph 传统RAG[Traditional RAG]
        T1[只能检索文本块]
        T2[丢失表格数据]
        T3[忽略图表信息]
        T4[缺乏数据支撑]
    end
    
    subgraph 多模态RAG[Multimodal RAG]
        M1[检索文本+表格+图表]
        M2[理解数值关系]
        M3[分析趋势模式]
        M4[数据驱动分析]
    end
    
    Q -->|局限| T1
    Q -->|局限| T2
    Q -->|局限| T3
    Q -->|局限| T4
    
    Q -->|优势| M1
    Q -->|优势| M2
    Q -->|优势| M3
    Q -->|优势| M4

classDef limitation fill:#ffebee,stroke:#c62828,stroke-width:2px;
classDef advantage fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px;

class T1,T2,T3,T4 limitation;
class M1,M2,M3,M4 advantage;
```

### 多模态类型

| 模态 | 数据示例 | 检索方式 | 生成理解 |
|------|----------|----------|----------|
| **文本** | 文档段落 | 向量相似度 | LLM 直接理解 |
| **表格** | Excel/CSV | 结构化查询 + 向量 | Markdown 转换 |
| **图表** | 折线图/柱状图 | 视觉嵌入 | VLM 分析 |
| **图像** | 截图/照片 | CLIP 嵌入 | VLM 描述 |
| **公式** | LaTeX/MathML | 符号匹配 | 数学理解 |

## 核心架构设计

### 整体架构

```mermaid
graph TB
    subgraph "多模态 RAG 架构"
        A[用户查询] --> B[查询理解]
        B --> C{多模态路由}
        
        C -->|文本查询| D[文本检索]
        C -->|数据查询| E[表格检索]
        C -->|视觉查询| F[图像检索]
        
        D --> G[文本块]
        E --> H[表格数据]
        F --> I[图像块]
        
        G --> J[结果融合]
        H --> J
        I --> J
        
        J --> K[多模态重排]
        K --> L[上下文构建]
        L --> M[多模态生成]
        
        M --> N[带引用的回答]
    end
```

### 实现代码

```python
from typing import List, Dict, Any, Union, Optional
from dataclasses import dataclass
from enum import Enum
import base64
from io import BytesIO
from PIL import Image

class ModalityType(Enum):
    TEXT = "text"
    TABLE = "table"
    IMAGE = "image"
    CHART = "chart"
    FORMULA = "formula"

@dataclass
class MultimodalChunk:
    """多模态块"""
    id: str
    modality: ModalityType
    content: Any  # 文本内容或图像数据
    embedding: List[float]
    metadata: Dict[str, Any]
    page_number: int = 0
    chunk_index: int = 0

class MultimodalIndex:
    """
    多模态索引
    
    支持：
    1. 文本向量化存储
    2. 表格结构化存储
    3. 图像 CLIP 嵌入
    4. 混合检索
    """
    
    def __init__(
        self,
        text_embedder,
        vision_embedder,
        vector_store,
        table_store,
        image_store
    ):
        self.text_embedder = text_embedder
        self.vision_embedder = vision_embedder
        self.vector_store = vector_store
        self.table_store = table_store
        self.image_store = image_store
    
    async def index_document(
        self,
        document_path: str,
        parse_options: Dict = None
    ) -> List[MultimodalChunk]:
        """索引文档"""
        chunks = []
        
        # 1. 解析文档（支持 PDF、Word、PPT 等）
        parsed = await self._parse_document(document_path, parse_options)
        
        # 2. 处理文本块
        for text_block in parsed.get("text_blocks", []):
            chunk = await self._index_text(text_block)
            chunks.append(chunk)
        
        # 3. 处理表格
        for table in parsed.get("tables", []):
            chunk = await self._index_table(table)
            chunks.append(chunk)
        
        # 4. 处理图像
        for image in parsed.get("images", []):
            chunk = await self._index_image(image)
            chunks.append(chunk)
        
        return chunks
    
    async def _index_text(self, text_block: Dict) -> MultimodalChunk:
        """索引文本块"""
        embedding = await self.text_embedder.encode(text_block["content"])
        
        return MultimodalChunk(
            id=text_block["id"],
            modality=ModalityType.TEXT,
            content=text_block["content"],
            embedding=embedding,
            metadata=text_block.get("metadata", {})
        )
    
    async def _index_table(self, table: Dict) -> MultimodalChunk:
        """索引表格"""
        # 表格转 Markdown
        markdown_table = self._table_to_markdown(table)
        embedding = await self.text_embedder.encode(markdown_table)
        
        # 存储结构化数据
        await self.table_store.store(table)
        
        return MultimodalChunk(
            id=table["id"],
            modality=ModalityType.TABLE,
            content=markdown_table,
            embedding=embedding,
            metadata=table.get("metadata", {})
        )
    
    async def _index_image(self, image: Dict) -> MultimodalChunk:
        """索引图像"""
        # 使用 CLIP 编码图像
        embedding = await self.vision_embedder.encode(image["data"])
        
        # 存储图像
        await self.image_store.store(image)
        
        return MultimodalChunk(
            id=image["id"],
            modality=ModalityType.IMAGE,
            content=image["data"],
            embedding=embedding,
            metadata=image.get("metadata", {})
        )
    
    def _table_to_markdown(self, table: Dict) -> str:
        """表格转 Markdown"""
        headers = table.get("headers", [])
        rows = table.get("rows", [])
        
        # 生成 Markdown 表格
        lines = ["| " + " | ".join(headers) + " |"]
        lines.append("| " + " | ".join(["---"] * len(headers)) + " |")
        
        for row in rows:
            lines.append("| " + " | ".join(str(cell) for cell in row) + " |")
        
        return "\n".join(lines)
    
    async def search(
        self,
        query: str,
        modalities: List[ModalityType] = None,
        top_k: int = 10
    ) -> List[MultimodalChunk]:
        """多模态检索"""
        modalities = modalities or list(ModalityType)
        
        # 生成查询嵌入
        query_embedding = await self.text_embedder.encode(query)
        
        results = []
        
        # 1. 文本检索
        if ModalityType.TEXT in modalities:
            text_results = await self.vector_store.search(
                query_embedding, top_k=top_k
            )
            results.extend(text_results)
        
        # 2. 表格检索
        if ModalityType.TABLE in modalities:
            table_results = await self.table_store.search(
                query_embedding, top_k=top_k
            )
            results.extend(table_results)
        
        # 3. 图像检索
        if ModalityType.IMAGE in modalities or ModalityType.CHART in modalities:
            image_results = await self.image_store.search(
                query_embedding, top_k=top_k
            )
            results.extend(image_results)
        
        # 4. 重排序
        reranked = await self._rerank(query, results)
        
        return reranked[:top_k]
    
    async def _rerank(
        self,
        query: str,
        results: List[MultimodalChunk]
    ) -> List[MultimodalChunk]:
        """重排序"""
        # 使用交叉编码器重排序
        pairs = [(query, r.content) for r in results]
        scores = await self._cross_encoder_score(pairs)
        
        # 按分数排序
        for i, score in enumerate(scores):
            results[i].metadata["rerank_score"] = score
        
        results.sort(key=lambda x: x.metadata.get("rerank_score", 0), reverse=True)
        
        return results
    
    async def _cross_encoder_score(
        self,
        pairs: List[tuple]
    ) -> List[float]:
        """交叉编码器评分"""
        # 实现交叉编码器评分逻辑
        pass
```

## 表格处理

### 表格检测与提取

```python
import pandas as pd
from typing import List, Dict, Any

class TableProcessor:
    """
    表格处理器
    
    功能：
    1. 表格检测
    2. 结构化提取
    3. 质量评估
    4. Markdown 转换
    """
    
    async def extract_tables(self, document_path: str) -> List[Dict[str, Any]]:
        """从文档中提取表格"""
        # 使用 PDF 解析库提取表格
        tables = []
        
        # 示例：使用 pdfplumber
        import pdfplumber
        
        with pdfplumber.open(document_path) as pdf:
            for page_num, page in enumerate pdf.pages):
                extracted_tables = page.extract_tables()
                
                for table_idx, table in enumerate(extracted_tables):
                    processed_table = self._process_raw_table(
                        table,
                        page_num,
                        table_idx
                    )
                    tables.append(processed_table)
        
        return tables
    
    def _process_raw_table(
        self,
        raw_table: List[List[str]],
        page_num: int,
        table_idx: int
    ) -> Dict[str, Any]:
        """处理原始表格数据"""
        # 转换为 DataFrame
        df = pd.DataFrame(raw_table[1:], columns=raw_table[0])
        
        # 评估表格质量
        quality = self._assess_quality(df)
        
        # 提取元数据
        metadata = {
            "page_number": page_num,
            "table_index": table_idx,
            "rows": len(df),
            "columns": len(df.columns),
            "quality_score": quality["score"],
            "completeness": quality["completeness"],
            "has_headers": quality["has_headers"]
        }
        
        return {
            "id": f"table_{page_num}_{table_idx}",
            "headers": list(df.columns),
            "rows": df.values.tolist(),
            "metadata": metadata,
            "markdown": df.to_markdown(index=False)
        }
    
    def _assess_quality(self, df: pd.DataFrame) -> Dict:
        """评估表格质量"""
        total_cells = df.size
        non_empty = df.notna().sum().sum()
        
        completeness = non_empty / total_cells if total_cells > 0 else 0
        
        # 检查是否有标题行
        has_headers = all(
            df.iloc[0].notna() & (df.iloc[0] != "")
        ) if len(df) > 0 else False
        
        # 检测合并单元格
        has_merged_cells = df.duplicated(
            subset=list(range(len(df.columns)))
        
        return {
            "score": completeness * 0.7 + (0.3 if has_headers else 0),
            "completeness": completeness,
            "has_headers": has_headers,
            "has_merged_cells": has_merged_cells
        }
```

## 图像处理

### 图表检测与分类

```python
from typing import List, Dict, Any
from enum import Enum
import asyncio

class ChartType(Enum):
    LINE = "line_chart"
    BAR = "bar_chart"
    PIE = "pie_chart"
    SCATTER = "scatter_plot"
    TABLE = "table"
    HEATMAP = "heatmap"
    OTHER = "other"

class ChartDetector:
    """
    图表检测器
    
    功能：
    1. 检测图像是否为图表
    2. 分类图表类型
    3. 提取关键数据点
    """
    
    def __init__(self, vision_model):
        self.vision_model = vision_model
    
    async def detect(
        self,
        image_path: str
    ) -> Dict[str, Any]:
        """检测图表"""
        # 使用 VLM 分析图像
        analysis = await self.vision_model.analyze(
            image=image_path,
            prompt="分析这张图像，判断是否为图表。如果是图表，请识别图表类型（折线图、柱状图、饼图、散点图、表格、热力图等），并提取主要数据点。"
        )
        
        # 解析响应
        chart_type = self._parse_chart_type(analysis)
        data_points = self._extract_data_points(analysis)
        
        return {
            "is_chart": chart_type != ChartType.OTHER,
            "chart_type": chart_type.value,
            "description": analysis,
            "data_points": data_points
        }
    
    def _parse_chart_type(self, analysis: str) -> ChartType:
        """解析图表类型"""
        analysis_lower = analysis.lower()
        
        if "折线图" in analysis or "line" in analysis_lower:
            return ChartType.LINE
        elif "柱状图" in analysis or "bar" in analysis_lower:
            return ChartType.BAR
        elif "饼图" in analysis or "pie" in analysis_lower:
            return ChartType.PIE
        elif "散点图" in analysis or "scatter" in analysis_lower:
            return ChartType.SCATTER
        elif "表格" in analysis or "table" in analysis_lower:
            return ChartType.TABLE
        elif "热力图" in analysis or "heatmap" in analysis_lower:
            return ChartType.HEATMAP
        else:
            return ChartType.OTHER
    
    def _extract_data_points(self, analysis: str) -> List[Dict]:
        """提取数据点"""
        # 使用 VLM 提取具体数值
        # 实现数据点提取逻辑
        pass
```

## 多模态检索策略

### 混合检索

```python
from typing import List, Dict, Any
import numpy as np

class HybridRetriever:
    """
    混合检索器
    
    策略：
    1. 文本检索：向量相似度
    2. 表格检索：结构化查询 + 关键词
    3. 图像检索：CLIP 嵌入
    4. 分数融合：RRF 或加权平均
    """
    
    def __init__(
        self,
        text_retriever,
        table_retriever,
        image_retriever,
        fusion_method: str = "rrf"
    ):
        self.text_retriever = text_retriever
        self.table_retriever = table_retriever
        self.image_retriever = image_retriever
        self.fusion_method = fusion_method
    
    async def search(
        self,
        query: str,
        query_image: np.ndarray = None,
        top_k: int = 10,
        weights: Dict[str, float] = None
    ) -> List[Dict]:
        """
        混合检索
        
        Args:
            query: 文本查询
            query_image: 可选的图像查询
            top_k: 返回结果数
            weights: 各模态权重
        """
        weights = weights or {
            "text": 0.4,
            "table": 0.3,
            "image": 0.3
        }
        
        # 1. 并行检索各模态
        text_results = await self.text_retriever.search(query, top_k * 2)
        table_results = await self.table_retriever.search(query, top_k * 2)
        image_results = await self.image_retriever.search(
            query_image or query, top_k * 2
        )
        
        # 2. 标准化分数
        text_scores = self._normalize_scores(text_results)
        table_scores = self._normalize_scores(table_results)
        image_scores = self._normalize_scores(image_results)
        
        # 3. 分数融合
        fused_results = self._fuse_scores(
            text_results, text_scores,
            table_results, table_scores,
            image_results, image_scores,
            weights
        )
        
        # 4. 返回 top_k
        return fused_results[:top_k]
    
    def _normalize_scores(self, results: List[Dict]) -> Dict[str, float]:
        """Min-Max 标准化"""
        if not results:
            return {}
        
        scores = [r.get("score", 0) for r in results]
        min_score, max_score = min(scores), max(scores)
        
        if max_score == min_score:
            return {r["id"]: 0.5 for r in results}
        
        return {
            r["id"]: (r.get("score", 0) - min_score) / (max_score - min_score)
            for r in results
        }
    
    def _fuse_scores(
        self,
        text_results, text_scores,
        table_results, table_scores,
        image_results, image_scores,
        weights: Dict[str, float]
    ) -> List[Dict]:
        """融合分数"""
        # 收集所有唯一结果
        all_ids = set()
        all_ids.update(r["id"] for r in text_results)
        all_ids.update(r["id"] for r in table_results)
        all_ids.update(r["id"] for r in image_results)
        
        fused = []
        
        for result_id in all_ids:
            # 获取各模态分数
            t_score = text_scores.get(result_id, 0)
            tb_score = table_scores.get(result_id, 0)
            i_score = image_scores.get(result_id, 0)
            
            # 查找原始结果
            original = None
            for r in text_results + table_results + image_results:
                if r["id"] == result_id:
                    original = r
                    break
            
            # 计算融合分数
            if self.fusion_method == "rrf":
                # RRF (Reciprocal Rank Fusion)
                fused_score = self._rrf_fusion(
                    t_score, tb_score, i_score
                )
            elif self.fusion_method == "weighted":
                fused_score = (
                    weights["text"] * t_score +
                    weights["table"] * tb_score +
                    weights["image"] * i_score
                )
            else:
                fused_score = (t_score + tb_score + i_score) / 3
            
            if original:
                result = original.copy()
                result["fused_score"] = fused_score
                fused.append(result)
        
        # 按融合分数排序
        fused.sort(key=lambda x: x.get("fused_score", 0), reverse=True)
        
        return fused
    
    def _rrf_fusion(
        self,
        text_score: float,
        table_score: float,
        image_score: float
    ) -> float:
        """RRF 分数计算"""
        # RRF = (1 / (rank + k)) 简化版
        k = 60
        return (1 / ((1 - text_score) * k + 1) +
                1 / ((1 - table_score) * k + 1) +
                1 / ((1 - image_score) * k + 1))
```

## 多模态生成

### 上下文构建

```python
from typing import List, Dict, Any
from dataclasses import dataclass

@dataclass
class MultimodalContext:
    """多模态上下文"""
    text_chunks: List[str] = None
    tables: List[str] = None
    images: List[str] = None
    
    def to_prompt(self) -> str:
        """转换为提示词"""
        parts = []
        
        if self.text_chunks:
            parts.append("=== 相关文档内容 ===")
            parts.extend(self.text_chunks)
        
        if self.tables:
            parts.append("=== 相关表格数据 ===")
            parts.extend(self.tables)
        
        if self.images:
            parts.append("=== 相关图像 ===")
            for i, img in enumerate(self.images):
                parts.append(f"[图像 {i+1}]")
                # 描述图像内容
                parts.append(f"描述: {img.get('description', '')}")
                # 如果 VLM 提取了数据
                if img.get('data_points'):
                    parts.append(f"数据: {img['data_points']}")
        
        return "\n\n".join(parts)

class MultimodalPromptBuilder:
    """多模态提示词构建器"""
    
    def __init__(self, vision_model):
        self.vision_model = vision_model
    
    async def build_prompt(
        self,
        query: str,
        retrieved_chunks: List[Dict[str, Any]],
        system_prompt: str = None
    ) -> Dict[str, Any]:
        """
        构建多模态提示词
        
        Returns:
            {
                "text_messages": [...],
                "image_messages": [...]  # Base64 编码的图像
            }
        """
        context = MultimodalContext()
        images_for_vlm = []
        
        for chunk in retrieved_chunks:
            if chunk["modality"] == "text":
                context.text_chunks.append(chunk["content"])
            elif chunk["modality"] == "table":
                context.tables.append(chunk["content"])
            elif chunk["modality"] in ["image", "chart"]:
                # 对于图像，可能需要 VLM 预处理
                if self._needs_vlm_processing(chunk):
                    vlm_description = await self._describe_image(chunk)
                    images_for_vlm.append({
                        "image": chunk["content"],  # 图像数据
                        "description": vlm_description
                    })
                else:
                    images_for_vlm.append({
                        "image": chunk["content"],
                        "description": chunk.get("description", "")
                    })
        
        # 构建消息
        messages = []
        
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        
        # 文本上下文
        context_text = context.to_prompt()
        messages.append({
            "role": "user",
            "content": f"""用户问题: {query}

{context_text}

请基于以上多模态上下文回答用户问题。如果涉及图像，请直接引用相关图像描述。
"""
        })
        
        # 图像消息（如果使用 VLM）
        image_messages = []
        for img in images_for_vlm:
            image_messages.append({
                "type": "image_url",
                "image_url": {
                    "url": f"data:image/jpeg;base64,{self._encode_image(img['image'])}"
                }
            })
        
        return {
            "text_messages": messages,
            "image_messages": image_messages,
            "context_summary": context_text[:500]  # 用于调试
        }
    
    async def _describe_image(self, chunk: Dict) -> str:
        """使用 VLM 描述图像"""
        # 使用 VLM 分析图像并生成描述
        description = await self.vision_model.describe(chunk["content"])
        return description
    
    def _encode_image(self, image_data: Any) -> str:
        """编码图像为 Base64"""
        if isinstance(image_data, str):
            return image_data
        
        buffer = BytesIO()
        if isinstance(image_data, Image.Image):
            image_data.save(buffer, format="JPEG")
        else:
            img = Image.open(BytesIO(image_data))
            img.save(buffer, format="JPEG")
        
        return base64.b64encode(buffer.getvalue()).decode()
    
    def _needs_vlm_processing(self, chunk: Dict) -> bool:
        """判断是否需要 VLM 处理"""
        # 对于复杂图表，可能需要 VLM 理解
        return chunk.get("modality") == "chart" or chunk.get("complex", False)
```

## 性能优化

### 索引优化

```python
class MultimodalIndexOptimizer:
    """多模态索引优化器"""
    
    def __init__(self, index: MultimodalIndex):
        self.index = index
    
    async def optimize(self, batch_size: int = 100):
        """优化索引"""
        # 1. 批量处理
        await self._batch_index(batch_size)
        
        # 2. 索引压缩
        await self._compress_embeddings()
        
        # 3. 建立倒排索引
        await self._build_inverted_index()
    
    async def _batch_index(self, batch_size: int):
        """批量索引"""
        # 实现批量索引逻辑
        pass
    
    async def _compress_embeddings(self):
        """压缩嵌入向量"""
        # 使用 PQ (Product Quantization) 或 SVD 压缩
        pass
    
    async def _build_inverted_index(self):
        """建立倒排索引"""
        # 建立关键词到块ID的映射
        pass
```

### 查询优化

```python
class QueryOptimizer:
    """查询优化器"""
    
    def __init__(self, retriever: HybridRetriever):
        self.retriever = retriever
    
    async def optimize_query(self, query: str) -> Dict:
        """优化查询"""
        # 1. 查询扩展
        expanded = await self._expand_query(query)
        
        # 2. 意图分类
        intent = await self._classify_intent(query)
        
        # 3. 模态路由
        routing = self._get_modality_routing(intent)
        
        # 4. 权重调整
        weights = self._adjust_weights(intent)
        
        return {
            "original_query": query,
            "expanded_query": expanded,
            "intent": intent,
            "routing": routing,
            "weights": weights
        }
    
    async def _expand_query(self, query: str) -> str:
        """查询扩展"""
        # 使用 LLM 扩展查询
        pass
    
    async def _classify_intent(self, query: str) -> str:
        """意图分类"""
        # 分类：text/table/image/mixed
        pass
    
    def _get_modality_routing(self, intent: str) -> Dict[str, bool]:
        """获取模态路由"""
        routing_map = {
            "text": {"text": True, "table": False, "image": False},
            "numerical": {"text": True, "table": True, "image": False},
            "visual": {"text": True, "table": False, "image": True},
            "mixed": {"text": True, "table": True, "image": True}
        }
        return routing_map.get(intent, routing_map["mixed"])
    
    def _adjust_weights(self, intent: str) -> Dict[str, float]:
        """调整权重"""
        weight_map = {
            "text": {"text": 0.5, "table": 0.3, "image": 0.2},
            "numerical": {"text": 0.3, "table": 0.5, "image": 0.2},
            "visual": {"text": 0.3, "table": 0.2, "image": 0.5},
            "mixed": {"text": 0.4, "table": 0.3, "image": 0.3}
        }
        return weight_map.get(intent, weight_map["mixed"])
```

## 最佳实践

### 1. 文档预处理

```python
class DocumentPreprocessor:
    """文档预处理器"""
    
    async def preprocess(
        self,
        document_path: str,
        config: Dict = None
    ) -> Dict[str, Any]:
        """
        预处理文档
        
        步骤：
        1. 检测文档类型
        2. 提取各模态内容
        3. 质量评估
        4. 分块策略选择
        """
        config = config or {}
        
        # 1. 检测文档类型
        doc_type = self._detect_document_type(document_path)
        
        # 2. 提取内容
        if doc_type == "pdf":
            content = await self._process_pdf(document_path, config)
        elif doc_type == "docx":
            content = await self._process_docx(document_path, config)
        elif doc_type == "pptx":
            content = await self._process_pptx(document_path, config)
        else:
            content = await self._process_generic(document_path, config)
        
        # 3. 质量评估
        quality = self._assess_quality(content)
        
        # 4. 决定是否需要 OCR
        if content.get("needs_ocr", False):
            content = await self._perform_ocr(content)
        
        return {
            "content": content,
            "quality": quality,
            "doc_type": doc_type
        }
```

### 2. 评估指标

```python
class MultimodalMetrics:
    """多模态 RAG 评估指标"""
    
    def __init__(self):
        self.metrics = {
            "text_precision": [],
            "table_recall": [],
            "image_relevancy": [],
            "cross_modal_consistency": []
        }
    
    def calculate(self) -> Dict:
        """计算评估指标"""
        return {
            "text_precision": np.mean(self.metrics["text_precision"]),
            "table_recall": np.mean(self.metrics["table_recall"]),
            "image_relevancy": np.mean(self.metrics["image_relevancy"]),
            "cross_modal_consistency": np.mean(self.metrics["cross_modal_consistency"])
        }
```

## 结论

多模态 RAG 是 RAG 技术的重要发展方向，它：

1. **扩展了知识边界**：从文本到图像、表格、图表
2. **提升了回答质量**：数据驱动的分析
3. **增强了理解能力**：跨模态推理

**核心技术挑战**：
- 高效的多模态索引
- 准确的模态路由
- 有效的分数融合
- 资源消耗控制

**未来趋势**：
- 端到端多模态模型
- 更强的图表理解能力
- 实时多模态处理
- 更丰富的模态支持（音频、视频）

## 参考资源

- [CLIP 论文](https://arxiv.org/abs/2103.00020)
- [BLIP 论文](https://arxiv.org/abs/2201.12086)
- [LLaVA 论文](https://arxiv.org/abs/2304.08485)
- [多模态 RAG 综述](https://arxiv.org/abs/2401.14256)
