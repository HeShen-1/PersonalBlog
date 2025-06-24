/**
 * RAG (检索增强生成) 相关类型定义
 */

/**
 * 文档接口
 */
export interface RAGDocument {
    id: string;
    content: string;
    metadata: {
        source: string;
        title?: string;
        section?: 'beginning' | 'middle' | 'end';
        timestamp?: string;
        url?: string;
        [key: string]: any;
    };
    embedding?: number[];
}

/**
 * 文档块接口
 */
export interface DocumentChunk {
    id: string;
    content: string;
    metadata: RAGDocument['metadata'];
    startIndex: number;
    endIndex: number;
}

/**
 * 检索查询接口
 */
export interface RetrievalQuery {
    query: string;
    section?: 'beginning' | 'middle' | 'end';
    topK?: number;
    threshold?: number;
    filters?: Record<string, any>;
}

/**
 * 检索结果接口
 */
export interface RetrievalResult {
    document: DocumentChunk;
    score: number;
    relevance: number;
}

/**
 * RAG状态接口
 */
export interface RAGState {
    question: string;
    query?: RetrievalQuery;
    context: DocumentChunk[];
    answer: string;
    sources: string[];
    isLoading: boolean;
    error?: string;
}

/**
 * 向量存储接口
 */
export interface VectorStore {
    addDocuments(documents: DocumentChunk[]): Promise<void>;
    similaritySearch(query: string, options?: {
        topK?: number;
        threshold?: number;
        filter?: (doc: DocumentChunk) => boolean;
    }): Promise<RetrievalResult[]>;
    deleteDocument(id: string): Promise<void>;
    clear(): Promise<void>;
}

/**
 * 文档加载器配置
 */
export interface DocumentLoaderConfig {
    type: 'web' | 'file' | 'text';
    source: string;
    chunkSize?: number;
    chunkOverlap?: number;
    customSplitter?: (text: string) => string[];
}

/**
 * 嵌入模型配置
 */
export interface EmbeddingConfig {
    provider: 'openai' | 'huggingface' | 'local';
    model: string;
    apiKey?: string;
    dimensions?: number;
}

/**
 * RAG配置接口
 */
export interface RAGConfig {
    embedding: EmbeddingConfig;
    retrieval: {
        topK: number;
        threshold: number;
        rerankModel?: string;
    };
    generation: {
        temperature: number;
        maxTokens: number;
        systemPrompt?: string;
    };
    indexing: {
        chunkSize: number;
        chunkOverlap: number;
        batchSize: number;
    };
}

/**
 * 聊天历史和RAG结合的消息接口
 */
export interface RAGChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    sources?: string[];
    retrievedContext?: DocumentChunk[];
    metadata?: {
        tokensUsed?: number;
        retrievalScore?: number;
        processingTime?: number;
    };
}

/**
 * RAG聊天会话接口
 */
export interface RAGChatSession {
    id: string;
    title: string;
    messages: RAGChatMessage[];
    createdAt: Date;
    updatedAt: Date;
    knowledgeBase?: string;
    config: RAGConfig;
}

/**
 * 知识库接口
 */
export interface KnowledgeBase {
    id: string;
    name: string;
    description: string;
    documents: RAGDocument[];
    createdAt: Date;
    updatedAt: Date;
    isIndexed: boolean;
    indexingProgress?: number;
}

/**
 * 查询分析结果
 */
export interface QueryAnalysis {
    intent: 'search' | 'summarize' | 'compare' | 'explain';
    entities: string[];
    keywords: string[];
    section?: 'beginning' | 'middle' | 'end';
    complexity: 'simple' | 'medium' | 'complex';
    requiresContext: boolean;
} 