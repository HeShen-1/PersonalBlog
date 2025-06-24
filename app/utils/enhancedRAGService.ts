/**
 * 增强版RAG服务 - 基于LangChain最佳实践
 * 实现完整的文档加载、切分、嵌入、存储和检索流程
 */

import {
    RAGDocument,
    DocumentChunk,
    RetrievalQuery,
    RetrievalResult,
    RAGState,
    VectorStore,
    QueryAnalysis,
    DocumentLoaderConfig,
} from '../types/rag';

import { OpenAI } from '@langchain/openai'
import { OpenAIEmbeddings } from '@langchain/openai'
import { Document } from '@langchain/core/documents'
import { MemoryVectorStore } from 'langchain/vectorstores/memory'
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter'
import { ChatOpenAI } from '@langchain/openai'
import { RunnableSequence } from '@langchain/core/runnables'
import { StringOutputParser } from '@langchain/core/output_parsers'
import {
    ChatPromptTemplate,
    SystemMessagePromptTemplate,
    HumanMessagePromptTemplate,
    AIMessagePromptTemplate
} from '@langchain/core/prompts'
import { formatDocumentsAsString } from 'langchain/util/document'

// 文档加载器
import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf'
import { TextLoader } from 'langchain/document_loaders/fs/text'
import { CSVLoader } from '@langchain/community/document_loaders/fs/csv'
import { JSONLoader } from 'langchain/document_loaders/fs/json'
import mammoth from 'mammoth'

/**
 * 类型定义
 */
export interface RAGQueryResult {
    answer: string
    sources: string[]
    confidence?: number
    retrievedDocs?: Document<Record<string, any>>[]
}

export interface RAGConfig {
    apiKey: string
    baseURL?: string
    embeddingModel?: string
    chatModel?: string
    temperature?: number
    maxTokens?: number
    chunkSize?: number
    chunkOverlap?: number
    maxRetrievedDocs?: number
}

/**
 * 简化的文本嵌入服务
 * 在实际应用中应该使用OpenAI Embeddings API
 */
class SimpleEmbeddingService {
    private cache: Map<string, number[]> = new Map();

    /**
     * 生成文本嵌入向量
     */
    async embed(text: string): Promise<number[]> {
        // 检查缓存
        if (this.cache.has(text)) {
            return this.cache.get(text)!;
        }

        // 生成简化嵌入（实际应用中应调用OpenAI API）
        const embedding = this.generateSimpleEmbedding(text);
        this.cache.set(text, embedding);
        return embedding;
    }

    /**
     * 批量嵌入
     */
    async embedBatch(texts: string[]): Promise<number[][]> {
        const embeddings: number[][] = [];
        for (const text of texts) {
            embeddings.push(await this.embed(text));
        }
        return embeddings;
    }

    /**
     * 生成简化嵌入向量（模拟实现）
     */
    private generateSimpleEmbedding(text: string): number[] {
        const words = text.toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length > 0);

        const embedding = new Array(384).fill(0);

        // 基于词频和位置生成特征
        const wordCounts = new Map<string, number>();
        words.forEach(word => {
            wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
        });

        // 使用词频、位置信息生成向量
        words.forEach((word, index) => {
            const tf = (wordCounts.get(word) || 0) / words.length;
            const positionWeight = 1 / (index + 1);

            for (let i = 0; i < word.length && i < 10; i++) {
                const charCode = word.charCodeAt(i);
                const dimension = (charCode * (i + 1)) % 384;
                embedding[dimension] += tf * positionWeight;
            }
        });

        // 归一化
        const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
        return norm > 0 ? embedding.map(val => val / norm) : embedding;
    }
}

/**
 * 内存向量存储
 * 实现与LangChain兼容的向量存储接口
 */
class InMemoryVectorStore implements VectorStore {
    private documents: Map<string, DocumentChunk> = new Map();
    private embeddings: Map<string, number[]> = new Map();
    private embeddingService: SimpleEmbeddingService;

    constructor() {
        this.embeddingService = new SimpleEmbeddingService();
    }

    async addDocuments(documents: DocumentChunk[]): Promise<void> {
        for (const doc of documents) {
            try {
                this.documents.set(doc.id, doc);
                const embedding = await this.embeddingService.embed(doc.content);
                this.embeddings.set(doc.id, embedding);
            } catch (error) {
            }
        }
    }

    async similaritySearch(
        query: string,
        options?: {
            topK?: number;
            threshold?: number;
            filter?: (doc: DocumentChunk) => boolean;
        }
    ): Promise<RetrievalResult[]> {
        if (this.documents.size === 0) {
            return [];
        }

        const queryEmbedding = await this.embeddingService.embed(query);
        const results: RetrievalResult[] = [];

        for (const [id, docEmbedding] of this.embeddings) {
            const document = this.documents.get(id)!;

            // 应用过滤器
            if (options?.filter && !options.filter(document)) {
                continue;
            }

            const similarity = this.cosineSimilarity(queryEmbedding, docEmbedding);

            if (!options?.threshold || similarity >= options.threshold) {
                results.push({
                    document,
                    score: similarity,
                    relevance: similarity
                });
            }
        }

        // 按相似度排序
        results.sort((a, b) => b.score - a.score);

        const topK = options?.topK || 4;
        const topResults = results.slice(0, topK);

        return topResults;
    }

    async deleteDocument(id: string): Promise<void> {
        this.documents.delete(id);
        this.embeddings.delete(id);
    }

    async clear(): Promise<void> {
        this.documents.clear();
        this.embeddings.clear();
    }

    /**
     * 计算余弦相似度
     */
    private cosineSimilarity(a: number[], b: number[]): number {
        if (a.length !== b.length) return 0;

        let dotProduct = 0;
        let normA = 0;
        let normB = 0;

        for (let i = 0; i < a.length; i++) {
            dotProduct += a[i] * b[i];
            normA += a[i] * a[i];
            normB += b[i] * b[i];
        }

        const denominator = Math.sqrt(normA) * Math.sqrt(normB);
        return denominator === 0 ? 0 : dotProduct / denominator;
    }

    getDocumentCount(): number {
        const count = this.documents.size;
        return count;
    }
}

/**
 * 增强的RAG服务
 * 使用LangChain实现完整的文档索引和检索功能
 */
export class EnhancedRAGService {
    private embeddings: OpenAIEmbeddings
    private vectorStore: MemoryVectorStore | null = null
    private chatModel: ChatOpenAI
    private textSplitter: RecursiveCharacterTextSplitter
    private config: RAGConfig

    constructor(config: RAGConfig) {
        this.config = config

        // 初始化嵌入模型
        this.embeddings = new OpenAIEmbeddings({
            openAIApiKey: config.apiKey,
            modelName: config.embeddingModel || 'text-embedding-3-small',
            ...(config.baseURL && { configuration: { baseURL: config.baseURL } })
        })

        // 初始化聊天模型
        this.chatModel = new ChatOpenAI({
            openAIApiKey: config.apiKey,
            modelName: config.chatModel || 'gpt-3.5-turbo',
            temperature: config.temperature || 0.7,
            maxTokens: config.maxTokens || 2048,
            ...(config.baseURL && { configuration: { baseURL: config.baseURL } })
        })

        // 初始化文本分割器
        this.textSplitter = new RecursiveCharacterTextSplitter({
            chunkSize: config.chunkSize || 1000,
            chunkOverlap: config.chunkOverlap || 200,
            separators: ["\n\n", "\n", "。", "！", "？", ".", "!", "?", " ", ""]
        })
    }

    /**
     * 加载文档
     */
    async loadDocument(file: File): Promise<Document[]> {
        const fileType = file.name.split('.').pop()?.toLowerCase()
        let loader: any

        // 根据文件类型选择加载器
        switch (fileType) {
            case 'pdf':
                loader = new PDFLoader(file as any)
                break
            case 'txt':
            case 'md':
                const textContent = await file.text()
                return [new Document({
                    pageContent: textContent,
                    metadata: {
                        source: file.name,
                        title: file.name,
                        type: fileType
                    }
                })]
            case 'csv':
                loader = new CSVLoader(file as any)
                break
            case 'json':
                loader = new JSONLoader(file as any)
                break
            case 'docx':
            case 'doc':
                // 使用mammoth库处理DOCX文件
                const arrayBuffer = await file.arrayBuffer()
                const result = await mammoth.extractRawText({ arrayBuffer })
                return [new Document({
                    pageContent: result.value,
                    metadata: {
                        source: file.name,
                        title: file.name,
                        type: fileType
                    }
                })]
            default:
                throw new Error(`不支持的文件类型: ${fileType}`)
        }

        // 加载文档
        const docs = await loader.load()

        // 添加元数据
        docs.forEach((doc: any, index: any) => {
            doc.metadata = {
                ...doc.metadata,
                source: file.name,
                title: file.name,
                type: fileType,
                pageNumber: index + 1,
                uploadedAt: new Date()
            }
        })

        return docs
    }

    /**
     * 索引文档
     */
    async indexDocuments(documents: Document[]): Promise<void> {
        // 分割文档
        const splitDocs = await this.textSplitter.splitDocuments(documents)

        // 创建或更新向量存储
        if (this.vectorStore) {
            // 添加到现有存储
            await this.vectorStore.addDocuments(splitDocs)
        } else {
            // 创建新的向量存储
            this.vectorStore = await MemoryVectorStore.fromDocuments(
                splitDocs,
                this.embeddings
            )
        }
    }

    /**
     * 查询文档
     */
    async query(
        question: string,
        chatHistory: Array<{ role: string; content: string }> = []
    ): Promise<RAGQueryResult> {
        if (!this.vectorStore) {
            throw new Error('没有索引的文档，请先上传文档')
        }

        // 检索相关文档
        const retriever = this.vectorStore.asRetriever({
            k: this.config.maxRetrievedDocs || 4
        })

        const relevantDocs = await retriever.invoke(question)

        // 构建上下文
        const context = formatDocumentsAsString(relevantDocs)

        // 构建聊天历史
        const formattedChatHistory = chatHistory
            .map(msg => `${msg.role === 'user' ? '用户' : 'AI'}: ${msg.content}`)
            .join('\n')

        // 创建提示词模板
        const systemTemplate = `你是一个基于文档知识的AI助手。请根据提供的文档内容回答用户的问题。
如果文档中没有相关信息，请明确说明。回答时要准确、详细，并尽可能引用文档中的原文。

文档内容：
{context}

{chatHistory}`;

        const humanTemplate = `问题：{question}`;

        const prompt = ChatPromptTemplate.fromMessages([
            SystemMessagePromptTemplate.fromTemplate(systemTemplate),
            HumanMessagePromptTemplate.fromTemplate(humanTemplate)
        ])

        // 创建处理链
        const chain = RunnableSequence.from([
            prompt,
            this.chatModel,
            new StringOutputParser()
        ])

        // 执行查询
        const answer = await chain.invoke({
            context,
            chatHistory: formattedChatHistory ? `\n对话历史：\n${formattedChatHistory}\n` : '',
            question
        })

        // 提取来源
        const sources = [...new Set(relevantDocs.map(doc => doc.metadata.source))]

        return {
            answer,
            sources,
            retrievedDocs: relevantDocs
        }
    }

    /**
     * 清空索引
     */
    async clearIndex(): Promise<void> {
        this.vectorStore = null
    }

    /**
     * 获取索引统计信息
     */
    async getIndexStats(): Promise<{
        documentCount: number
        sources: string[]
    }> {
        if (!this.vectorStore) {
            return {
                documentCount: 0,
                sources: []
            }
        }

        // 获取所有文档
        const docs = await this.vectorStore.similaritySearch('', 1000)
        const sources = [...new Set(docs.map(doc => doc.metadata.source))]

        return {
            documentCount: docs.length,
            sources
        }
    }

    /**
     * 导出向量存储
     */
    async exportVectorStore(): Promise<string> {
        if (!this.vectorStore) {
            throw new Error('没有可导出的向量存储')
        }

        // 将向量存储转换为可序列化的格式
        const docs = await this.vectorStore.similaritySearch('', 1000)
        const exportData = {
            documents: docs.map(doc => ({
                pageContent: doc.pageContent,
                metadata: doc.metadata
            })),
            config: this.config,
            exportedAt: new Date()
        }

        return JSON.stringify(exportData, null, 2)
    }

    /**
     * 导入向量存储
     */
    async importVectorStore(data: string): Promise<void> {
        const importData = JSON.parse(data)

        // 验证数据格式
        if (!importData.documents || !Array.isArray(importData.documents)) {
            throw new Error('无效的导入数据格式')
        }

        // 重建文档
        const documents = importData.documents.map((doc: any) =>
            new Document({
                pageContent: doc.pageContent,
                metadata: doc.metadata
            })
        )

        // 重新索引文档
        await this.indexDocuments(documents)
    }

    /**
     * 高级查询（支持多种查询策略）
     */
    async advancedQuery(
        question: string,
        options: {
            queryType?: 'similarity' | 'mmr' | 'threshold'
            threshold?: number
            lambda?: number
            fetchK?: number
        } = {}
    ): Promise<RAGQueryResult> {
        if (!this.vectorStore) {
            throw new Error('没有索引的文档')
        }

        let relevantDocs: Document[]

        // 根据查询类型选择不同的检索策略
        switch (options.queryType) {
            case 'mmr':
                // 最大边际相关性（MMR）检索
                relevantDocs = await this.vectorStore.maxMarginalRelevanceSearch(
                    question,
                    {
                        k: this.config.maxRetrievedDocs || 4,
                        fetchK: options.fetchK || 20,
                        lambda: options.lambda || 0.5
                    }
                )
                break

            case 'threshold':
                // 基于相似度阈值的检索
                const results = await this.vectorStore.similaritySearchWithScore(
                    question,
                    this.config.maxRetrievedDocs || 4
                )
                relevantDocs = results
                    .filter(([_, score]) => score >= (options.threshold || 0.7))
                    .map(([doc, _]) => doc)
                break

            default:
                // 默认相似度检索
                relevantDocs = await this.vectorStore.similaritySearch(
                    question,
                    this.config.maxRetrievedDocs || 4
                )
        }

        // 构建增强的上下文，包含相似度分数
        const contextWithScores = await Promise.all(
            relevantDocs.map(async (doc) => {
                const [_, score] = (await this.vectorStore!.similaritySearchWithScore(
                    doc.pageContent,
                    1
                ))[0]
                return `[相关度: ${(score * 100).toFixed(1)}%]\n${doc.pageContent}`
            })
        )

        const enhancedContext = contextWithScores.join('\n\n---\n\n')

        // 创建增强的提示词
        const systemTemplate = `你是一个专业的文档问答AI助手。请根据提供的文档内容准确回答用户的问题。

要求：
1. 如果文档中有相关信息，请详细准确地回答
2. 优先引用相关度高的内容
3. 如果信息不完整，请说明还需要什么信息
4. 如果文档中没有相关信息，请明确说明

文档内容（按相关度排序）：
{context}`;

        const prompt = ChatPromptTemplate.fromMessages([
            SystemMessagePromptTemplate.fromTemplate(systemTemplate),
            HumanMessagePromptTemplate.fromTemplate('问题：{question}')
        ])

        const chain = RunnableSequence.from([
            prompt,
            this.chatModel,
            new StringOutputParser()
        ])

        const answer = await chain.invoke({
            context: enhancedContext,
            question
        })

        return {
            answer,
            sources: [...new Set(relevantDocs.map(doc => doc.metadata.source))],
            confidence: relevantDocs.length > 0 ?
                relevantDocs.reduce((sum, doc, i) => sum + (1 - i * 0.2), 0) / relevantDocs.length :
                0,
            retrievedDocs: relevantDocs
        }
    }
}

// 创建默认的RAG服务实例
let defaultRAGService: EnhancedRAGService | null = null

/**
 * 获取默认的RAG服务实例
 */
export function getRAGService(config?: RAGConfig): EnhancedRAGService {
    if (!defaultRAGService || config) {
        const apiKey = config?.apiKey || process.env.NEXT_PUBLIC_OPENAI_API_KEY || ''
        if (!apiKey) {
            throw new Error('请提供OpenAI API密钥')
        }

        defaultRAGService = new EnhancedRAGService({
            apiKey,
            baseURL: config?.baseURL || process.env.NEXT_PUBLIC_OPENAI_BASE_URL,
            ...config
        })
    }

    return defaultRAGService
}

// 导出工具函数
export { formatDocumentsAsString } from 'langchain/util/document'
export { Document } from '@langchain/core/documents'

/**
 * 创建默认配置
 */
export function createEnhancedRAGConfig(): RAGConfig {
    return {
        apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY || '',
        baseURL: process.env.NEXT_PUBLIC_OPENAI_BASE_URL,
        embeddingModel: 'text-embedding-3-small',
        chatModel: 'gpt-3.5-turbo',
        temperature: 0.7,
        maxTokens: 2048,
        chunkSize: 1000,
        chunkOverlap: 200,
        maxRetrievedDocs: 4
    }
} 