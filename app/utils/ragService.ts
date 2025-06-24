import {
    RAGDocument,
    DocumentChunk,
    RetrievalQuery,
    RetrievalResult,
    RAGState,
    VectorStore,
    DocumentLoaderConfig,
    RAGConfig,
    QueryAnalysis,
    EmbeddingConfig
} from '../types/rag';

/**
 * 简单的内存向量存储实现
 */
class InMemoryVectorStore implements VectorStore {
    private documents: Map<string, DocumentChunk> = new Map();
    private embeddings: Map<string, number[]> = new Map();

    async addDocuments(documents: DocumentChunk[]): Promise<void> {
        for (const doc of documents) {
            this.documents.set(doc.id, doc);
            // 这里应该调用嵌入API，暂时使用模拟的嵌入向量
            const embedding = await this.generateEmbedding(doc.content);
            this.embeddings.set(doc.id, embedding);
        }
    }

    async similaritySearch(query: string, options?: {
        topK?: number;
        threshold?: number;
        filter?: (doc: DocumentChunk) => boolean;
    }): Promise<RetrievalResult[]> {
        const queryEmbedding = await this.generateEmbedding(query);
        const results: RetrievalResult[] = [];

        // 使用for...of循环处理Map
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

        // 按相似度排序并限制结果数量
        results.sort((a, b) => b.score - a.score);
        return results.slice(0, options?.topK || 5);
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
     * 生成文本嵌入向量（模拟实现）
     */
    private async generateEmbedding(text: string): Promise<number[]> {
        // 实际项目中这里应该调用OpenAI Embeddings API
        // 暂时使用简单的哈希函数生成模拟向量
        const words = text.toLowerCase().split(/\s+/).filter(word => word.length > 0);
        const embedding = new Array(384).fill(0);

        for (let i = 0; i < words.length; i++) {
            const word = words[i];
            if (word) {
                for (let j = 0; j < word.length; j++) {
                    const charCode = word.charCodeAt(j);
                    embedding[j % 384] += charCode * (i + 1);
                }
            }
        }

        // 归一化
        const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
        return embedding.map(val => val / norm);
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
            const aVal = a[i] || 0;
            const bVal = b[i] || 0;

            dotProduct += aVal * bVal;
            normA += aVal * aVal;
            normB += bVal * bVal;
        }

        return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    }
}

/**
 * 文档分割器
 */
class RecursiveCharacterTextSplitter {
    constructor(
        private chunkSize: number = 1000,
        private chunkOverlap: number = 200
    ) { }

    splitDocuments(documents: RAGDocument[]): DocumentChunk[] {
        const chunks: DocumentChunk[] = [];

        for (const doc of documents) {
            const documentChunks = this.splitText(doc.content);
            let currentIndex = 0;

            for (let i = 0; i < documentChunks.length; i++) {
                const chunk = documentChunks[i];
                if (chunk) {
                    const chunkId = `${doc.id}_chunk_${i}`;

                    chunks.push({
                        id: chunkId,
                        content: chunk,
                        metadata: { ...doc.metadata },
                        startIndex: currentIndex,
                        endIndex: currentIndex + chunk.length
                    });

                    currentIndex += chunk.length - this.chunkOverlap;
                }
            }
        }

        return chunks;
    }

    private splitText(text: string): string[] {
        const chunks: string[] = [];
        const separators = ['\n\n', '\n', '. ', '! ', '? ', '; ', ' ', ''];

        return this.recursiveSplit(text, separators);
    }

    private recursiveSplit(text: string, separators: string[]): string[] {
        if (text.length <= this.chunkSize) {
            return [text];
        }

        const separator = separators[0];
        if (!separator) {
            return this.forceSplit(text);
        }

        const splits = text.split(separator);

        if (splits.length === 1) {
            // 当前分隔符无法分割，尝试下一个
            if (separators.length > 1) {
                return this.recursiveSplit(text, separators.slice(1));
            } else {
                // 强制分割
                return this.forceSplit(text);
            }
        }

        const chunks: string[] = [];
        let currentChunk = '';

        for (const split of splits) {
            if (currentChunk.length + split.length + separator.length <= this.chunkSize) {
                currentChunk += (currentChunk ? separator : '') + split;
            } else {
                if (currentChunk) {
                    chunks.push(currentChunk);
                }

                if (split.length > this.chunkSize) {
                    // 递归分割过长的片段
                    const subChunks = this.recursiveSplit(split, separators.slice(1));
                    chunks.push(...subChunks);
                    currentChunk = '';
                } else {
                    currentChunk = split;
                }
            }
        }

        if (currentChunk) {
            chunks.push(currentChunk);
        }

        return chunks;
    }

    private forceSplit(text: string): string[] {
        const chunks: string[] = [];
        for (let i = 0; i < text.length; i += this.chunkSize - this.chunkOverlap) {
            chunks.push(text.slice(i, i + this.chunkSize));
        }
        return chunks;
    }
}

/**
 * RAG服务主类
 */
export class RAGService {
    private vectorStore: VectorStore;
    private textSplitter: RecursiveCharacterTextSplitter;
    private config: RAGConfig;

    constructor(config: RAGConfig) {
        this.config = config;
        this.vectorStore = new InMemoryVectorStore();
        this.textSplitter = new RecursiveCharacterTextSplitter(
            config.indexing.chunkSize,
            config.indexing.chunkOverlap
        );
    }

    /**
     * 索引文档
     */
    async indexDocuments(documents: RAGDocument[]): Promise<void> {
        try {
            // 分割文档为块
            const chunks = this.textSplitter.splitDocuments(documents);

            // 更新元数据（按位置分类）
            const totalChunks = chunks.length;
            const third = Math.floor(totalChunks / 3);

            chunks.forEach((chunk, index) => {
                if (index < third) {
                    chunk.metadata.section = 'beginning';
                } else if (index < 2 * third) {
                    chunk.metadata.section = 'middle';
                } else {
                    chunk.metadata.section = 'end';
                }
            });

            // 添加到向量存储
            await this.vectorStore.addDocuments(chunks);
        } catch (error) {
            // 忽略
        }
    }

    /**
     * 分析查询
     */
    async analyzeQuery(question: string): Promise<QueryAnalysis> {
        // 简单的查询分析实现
        const words = question.toLowerCase().split(/\s+/);

        // 提取关键词
        const stopWords = new Set(['是', '的', '在', '有', '和', '或', '但是', '因为', '所以', '什么', '如何', '为什么']);
        const keywords = words.filter(word => !stopWords.has(word) && word.length > 1);

        // 判断意图
        let intent: QueryAnalysis['intent'] = 'search';
        if (words.some(w => ['总结', '摘要', '概括'].includes(w))) {
            intent = 'summarize';
        } else if (words.some(w => ['比较', '对比', '区别'].includes(w))) {
            intent = 'compare';
        } else if (words.some(w => ['解释', '说明', '原理'].includes(w))) {
            intent = 'explain';
        }

        // 判断复杂度
        let complexity: QueryAnalysis['complexity'] = 'simple';
        if (words.length > 10) complexity = 'medium';
        if (words.length > 20 || words.some(w => ['分析', '评估', '比较'].includes(w))) {
            complexity = 'complex';
        }

        // 判断是否需要特定部分
        let section: QueryAnalysis['section'] | undefined;
        if (words.some(w => ['开始', '开头', '初始'].includes(w))) {
            section = 'beginning';
        } else if (words.some(w => ['结束', '结尾', '最后'].includes(w))) {
            section = 'end';
        }

        return {
            intent,
            entities: keywords.slice(0, 5), // 简单地将关键词作为实体
            keywords,
            section,
            complexity,
            requiresContext: intent !== 'search' || complexity !== 'simple'
        };
    }

    /**
     * 检索相关文档
     */
    async retrieveDocuments(query: RetrievalQuery): Promise<RetrievalResult[]> {
        try {
            const filter = query.section
                ? (doc: DocumentChunk) => doc.metadata.section === query.section
                : undefined;

            const results = await this.vectorStore.similaritySearch(query.query, {
                topK: query.topK || this.config.retrieval.topK,
                threshold: query.threshold || this.config.retrieval.threshold,
                filter
            });

            return results;
        } catch (error) {
            // 忽略
            return [];
        }
    }

    /**
     * 生成回答
     */
    async generateAnswer(
        question: string,
        context: DocumentChunk[],
        chatHistory?: { role: string; content: string }[]
    ): Promise<string> {
        try {
            // 构建上下文
            const contextText = context
                .map(doc => doc.content)
                .join('\n\n');

            // 构建系统提示
            const systemPrompt = this.config.generation.systemPrompt || `
你是一个专业的AI助手，专门用于回答基于提供文档的问题。请根据以下上下文信息来回答用户的问题。

重要指导原则：
1. 只基于提供的上下文信息回答问题
2. 如果上下文中没有相关信息，请明确说明
3. 保持回答的准确性和相关性
4. 如果可能，引用具体的信息来源
5. 回答要清晰、有条理且易于理解

上下文信息：
${contextText}
            `.trim();

            // 构建消息历史
            const messages = [];

            if (chatHistory && chatHistory.length > 0) {
                // 包含聊天历史
                messages.push({ role: 'system', content: systemPrompt });

                // 添加最近的聊天历史（限制数量以避免超出token限制）
                const recentHistory = chatHistory.slice(-5);
                messages.push(...recentHistory);

                messages.push({ role: 'user', content: question });
            } else {
                // 没有聊天历史的情况
                messages.push({ role: 'system', content: systemPrompt });
                messages.push({ role: 'user', content: question });
            }

            // 调用LLM生成回答
            // 这里应该调用实际的LLM API，暂时返回模拟响应
            const response = await this.callLLM(messages);

            return response;
        } catch (error) {
            // 忽略
            return '';
        }
    }

    /**
     * 完整的RAG处理流程
     */
    async processQuery(
        question: string,
        chatHistory?: { role: string; content: string }[]
    ): Promise<RAGState> {
        const state: RAGState = {
            question,
            context: [],
            answer: '',
            sources: [],
            isLoading: true
        };

        try {
            // 1. 分析查询
            const analysis = await this.analyzeQuery(question);

            // 2. 构建检索查询
            const retrievalQuery: RetrievalQuery = {
                query: question,
                section: analysis.section,
                topK: this.config.retrieval.topK
            };

            state.query = retrievalQuery;

            // 3. 检索相关文档
            const retrievalResults = await this.retrieveDocuments(retrievalQuery);
            state.context = retrievalResults.map(result => result.document);

            // 4. 生成回答
            state.answer = await this.generateAnswer(question, state.context, chatHistory);

            // 5. 提取来源
            state.sources = [...new Set(state.context.map(doc => doc.metadata.source))];

            state.isLoading = false;
            return state;
        } catch (error) {
            state.error = error instanceof Error ? error.message : '处理查询时发生错误';
            state.isLoading = false;
            return state;
        }
    }

    /**
     * 加载文档（支持多种来源）
     */
    async loadDocuments(config: DocumentLoaderConfig): Promise<RAGDocument[]> {
        switch (config.type) {
            case 'web':
                return this.loadWebDocument(config.source);
            case 'file':
                return this.loadFileDocument(config.source);
            case 'text':
                return this.loadTextDocument(config.source);
            default:
                throw new Error(`不支持的文档类型: ${config.type}`);
        }
    }

    /**
     * 从网页加载文档
     */
    private async loadWebDocument(url: string): Promise<RAGDocument[]> {
        try {
            // 这里应该实现网页抓取逻辑
            // 暂时返回模拟数据
            return [{
                id: `web_${Date.now()}`,
                content: `这是从 ${url} 加载的示例内容。在实际实现中，这里会包含网页的实际内容。`,
                metadata: {
                    source: url,
                    title: '示例网页文档',
                    timestamp: new Date().toISOString()
                }
            }];
        } catch (error) {
            // 忽略
            return [];
        }
    }

    /**
     * 从文件加载文档
     */
    private async loadFileDocument(filePath: string): Promise<RAGDocument[]> {
        // 实际项目中需要实现文件读取逻辑
        throw new Error('文件加载功能待实现');
    }

    /**
     * 从文本加载文档
     */
    private async loadTextDocument(text: string): Promise<RAGDocument[]> {
        return [{
            id: `text_${Date.now()}`,
            content: text,
            metadata: {
                source: 'user_input',
                timestamp: new Date().toISOString()
            }
        }];
    }

    /**
     * 调用LLM
     */
    private async callLLM(messages: { role: string; content: string }[]): Promise<string> {
        try {
            // 将多条消息合并为单条消息用于LangChain API
            let combinedMessage = '';

            // 找到系统提示词
            const systemMessage = messages.find(msg => msg.role === 'system');

            // 找到用户消息
            const userMessages = messages.filter(msg => msg.role === 'user');
            const assistantMessages = messages.filter(msg => msg.role === 'assistant');

            // 构建对话历史（如果有的话）
            const chatHistory: { role: string; content: string }[] = [];

            // 添加历史对话
            for (let i = 0; i < Math.min(assistantMessages.length, userMessages.length - 1); i++) {
                if (userMessages[i]) {
                    chatHistory.push({ role: 'user', content: userMessages[i].content });
                }
                if (assistantMessages[i]) {
                    chatHistory.push({ role: 'assistant', content: assistantMessages[i].content });
                }
            }

            // 当前用户问题
            const currentQuestion = userMessages[userMessages.length - 1]?.content || '';
            combinedMessage = currentQuestion;

            // 调用LangChain API
            const response = await fetch('/api/chat-langchain', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: combinedMessage,
                    systemPrompt: systemMessage?.content || this.config.generation.systemPrompt,
                    chatHistory: chatHistory.length > 0 ? chatHistory : undefined,
                    temperature: this.config.generation.temperature,
                    maxTokens: this.config.generation.maxTokens,
                    useExpressionLanguage: true
                }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`LLM API调用失败: ${response.status} ${errorText}`);
            }

            const data = await response.json();

            // 检查响应格式
            if (data.error) {
                throw new Error(`LLM API错误: ${data.error}`);
            }

            return data.content || data.message || '抱歉，无法生成回答。';
        } catch (error) {
            // 降级到模拟响应
            const question = messages[messages.length - 1]?.content || '';
            return `基于提供的上下文信息，我来回答您的问题："${question}"。

这是基于检索到的相关文档内容生成的回答。请检查以下配置：
1. OpenAI API密钥是否正确配置
2. 网络连接是否正常
3. API服务是否可用

如果问题持续存在，请联系管理员检查系统配置。`;
        }
    }

    /**
     * 清空向量存储
     */
    async clearIndex(): Promise<void> {
        await this.vectorStore.clear();
    }
}

/**
 * 创建默认RAG配置
 */
export function createDefaultRAGConfig(): RAGConfig {
    return {
        embedding: {
            provider: 'openai',
            model: 'text-embedding-ada-002',
            dimensions: 1536
        },
        retrieval: {
            topK: 5,
            threshold: 0.7
        },
        generation: {
            temperature: 0.7,
            maxTokens: 2048,
            systemPrompt: '你是一个专业的AI助手，请基于提供的上下文信息准确回答问题。'
        },
        indexing: {
            chunkSize: 1000,
            chunkOverlap: 200,
            batchSize: 10
        }
    };
} 