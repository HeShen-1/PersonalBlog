import { useState, useCallback, useRef, useEffect } from 'react';
import {
    RAGState,
    RAGDocument,
    DocumentLoaderConfig,
    KnowledgeBase,
    RAGChatMessage,
    RAGChatSession
} from '../types/rag';

/**
 * RAG Hook 的配置选项
 */
interface UseRAGOptions {
    enableStreaming?: boolean;
    autoSaveHistory?: boolean;
    maxHistoryLength?: number;
}

/**
 * RAG Hook 的返回类型
 */
interface UseRAGReturn {
    // 状态
    ragState: RAGState;
    knowledgeBases: KnowledgeBase[];
    currentSession: RAGChatSession | null;
    isConnected: boolean;

    // 文档管理
    indexDocuments: (documents: RAGDocument[]) => Promise<void>;
    loadAndIndexDocuments: (config: DocumentLoaderConfig) => Promise<void>;
    clearIndex: () => Promise<void>;

    // 查询处理
    query: (question: string, options?: { stream?: boolean }) => Promise<void>;
    stopQuery: () => void;

    // 会话管理
    startNewSession: (title?: string) => void;
    loadSession: (sessionId: string) => void;
    saveSession: () => Promise<void>;
    deleteSession: (sessionId: string) => void;

    // 知识库管理
    createKnowledgeBase: (name: string, description: string) => KnowledgeBase;
    selectKnowledgeBase: (kbId: string) => void;

    // 实用功能
    exportChatHistory: () => string;
    importChatHistory: (data: string) => void;
    getSourceDocuments: () => string[];

    // 连接状态
    checkConnection: () => Promise<boolean>;
}

/**
 * RAG功能的主要Hook
 */
export function useRAG(options: UseRAGOptions = {}): UseRAGReturn {
    const {
        enableStreaming = true,
        autoSaveHistory = true,
        maxHistoryLength = 50
    } = options;

    // 基础状态
    const [ragState, setRAGState] = useState<RAGState>({
        question: '',
        context: [],
        answer: '',
        sources: [],
        isLoading: false
    });

    const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
    const [currentSession, setCurrentSession] = useState<RAGChatSession | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    // Refs
    const abortControllerRef = useRef<AbortController | null>(null);
    const sessionStorageKey = 'rag_chat_sessions';
    const knowledgeBasesStorageKey = 'rag_knowledge_bases';

    /**
     * 检查RAG服务连接状态
     */
    const checkConnection = useCallback(async (): Promise<boolean> => {
        try {
            const response = await fetch('/api/rag', { method: 'GET' });
            const connected = response.ok;
            setIsConnected(connected);
            return connected;
        } catch (error) {
            console.error('RAG连接检查失败:', error);
            setIsConnected(false);
            return false;
        }
    }, []);

    /**
     * 索引文档
     */
    const indexDocuments = useCallback(async (documents: RAGDocument[]) => {
        try {
            setRAGState(prev => ({ ...prev, isLoading: true }));

            const response = await fetch('/api/rag', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'index_documents',
                    documents
                })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || '索引失败');
            }

            const result = await response.json();
            console.log('文档索引成功:', result);
        } catch (error) {
            console.error('文档索引失败:', error);
            setRAGState(prev => ({
                ...prev,
                error: error instanceof Error ? error.message : '索引失败'
            }));
            throw error;
        } finally {
            setRAGState(prev => ({ ...prev, isLoading: false }));
        }
    }, []);

    /**
     * 加载并索引文档
     */
    const loadAndIndexDocuments = useCallback(async (config: DocumentLoaderConfig) => {
        try {
            setRAGState(prev => ({ ...prev, isLoading: true }));

            const response = await fetch('/api/rag', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'load_and_index',
                    loaderConfig: config
                })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || '加载和索引失败');
            }

            const result = await response.json();
            console.log('文档加载和索引成功:', result);
        } catch (error) {
            console.error('文档加载和索引失败:', error);
            setRAGState(prev => ({
                ...prev,
                error: error instanceof Error ? error.message : '加载和索引失败'
            }));
            throw error;
        } finally {
            setRAGState(prev => ({ ...prev, isLoading: false }));
        }
    }, []);

    /**
     * 清空索引
     */
    const clearIndex = useCallback(async () => {
        try {
            const response = await fetch('/api/rag', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'clear_index' })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || '清空索引失败');
            }

            console.log('索引已清空');
        } catch (error) {
            console.error('清空索引失败:', error);
            throw error;
        }
    }, []);

    /**
     * 执行查询
     */
    const query = useCallback(async (
        question: string,
        options: { stream?: boolean } = {}
    ) => {
        // 注意：当前RAG API不支持流式响应，强制设置为false
        const useStream = false; // options.stream ?? enableStreaming;

        try {
            // 停止之前的查询
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }

            // 创建新的中止控制器
            abortControllerRef.current = new AbortController();
            const signal = abortControllerRef.current.signal;

            setRAGState(prev => ({
                ...prev,
                question,
                isLoading: true,
                error: undefined
            }));

            const chatHistory = currentSession?.messages.map(msg => ({
                role: msg.role,
                content: msg.content
            })) || [];

            console.log('发送RAG查询:', { question, chatHistoryLength: chatHistory.length });

            const response = await fetch('/api/rag', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'query',
                    question,
                    chatHistory,
                    stream: useStream
                }),
                signal
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('RAG查询请求失败:', response.status, errorData);
                throw new Error(errorData.error || `请求失败: ${response.status}`);
            }

            // 处理响应
            const apiResult = await response.json();
            console.log('RAG API响应:', apiResult);

            // 检查API响应格式
            if (!apiResult.success) {
                throw new Error(apiResult.error || '查询失败');
            }

            // 转换API响应为RAGState格式
            const ragStateResult: RAGState = {
                question: apiResult.question || question,
                context: apiResult.context || [],
                answer: apiResult.answer || '',
                sources: apiResult.sources || [],
                isLoading: false
            };

            console.log('转换后的RAG状态:', ragStateResult);

            // 更新状态
            setRAGState(ragStateResult);

            // 添加消息到会话
            addMessagesToSession(question, ragStateResult);

            // 自动保存会话
            if (autoSaveHistory && currentSession) {
                await saveSession();
            }

        } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') {
                console.log('查询被取消');
                return;
            }

            console.error('RAG查询失败:', error);
            setRAGState(prev => ({
                ...prev,
                isLoading: false,
                error: error instanceof Error ? error.message : '查询失败'
            }));
        }
    }, [enableStreaming, currentSession, autoSaveHistory]);

    /**
     * 添加消息到会话
     */
    const addMessagesToSession = (question: string, result: RAGState) => {
        if (currentSession) {
            const userMessage: RAGChatMessage = {
                id: `msg_${Date.now()}_user`,
                role: 'user',
                content: question,
                timestamp: new Date()
            };

            const assistantMessage: RAGChatMessage = {
                id: `msg_${Date.now()}_assistant`,
                role: 'assistant',
                content: result.answer,
                timestamp: new Date(),
                sources: result.sources,
                retrievedContext: result.context
            };

            setCurrentSession(prev => prev ? {
                ...prev,
                messages: [...prev.messages, userMessage, assistantMessage],
                updatedAt: new Date()
            } : null);
        }
    };

    /**
     * 停止当前查询
     */
    const stopQuery = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        setRAGState(prev => ({ ...prev, isLoading: false }));
    }, []);

    /**
     * 开始新会话
     */
    const startNewSession = useCallback((title?: string) => {
        const newSession: RAGChatSession = {
            id: `session_${Date.now()}`,
            title: title || `会话 ${new Date().toLocaleDateString()}`,
            messages: [],
            createdAt: new Date(),
            updatedAt: new Date(),
            config: {
                embedding: { provider: 'openai', model: 'text-embedding-ada-002' },
                retrieval: { topK: 5, threshold: 0.7 },
                generation: { temperature: 0.7, maxTokens: 2048 },
                indexing: { chunkSize: 1000, chunkOverlap: 200, batchSize: 10 }
            }
        };

        setCurrentSession(newSession);
        setRAGState({
            question: '',
            context: [],
            answer: '',
            sources: [],
            isLoading: false
        });
    }, []);

    /**
     * 加载会话
     */
    const loadSession = useCallback((sessionId: string) => {
        try {
            const sessions = getSavedSessions();
            const session = sessions.find(s => s.id === sessionId);

            if (session) {
                setCurrentSession(session);
                setRAGState({
                    question: '',
                    context: [],
                    answer: '',
                    sources: [],
                    isLoading: false
                });
            }
        } catch (error) {
            console.error('加载会话失败:', error);
        }
    }, []);

    /**
     * 保存当前会话
     */
    const saveSession = useCallback(async () => {
        if (!currentSession) return;

        try {
            const sessions = getSavedSessions();
            const existingIndex = sessions.findIndex(s => s.id === currentSession.id);

            if (existingIndex >= 0) {
                sessions[existingIndex] = currentSession;
            } else {
                sessions.push(currentSession);
            }

            // 限制会话数量
            if (sessions.length > maxHistoryLength) {
                sessions.splice(0, sessions.length - maxHistoryLength);
            }

            localStorage.setItem(sessionStorageKey, JSON.stringify(sessions));
        } catch (error) {
            console.error('保存会话失败:', error);
        }
    }, [currentSession, maxHistoryLength]);

    /**
     * 删除会话
     */
    const deleteSession = useCallback((sessionId: string) => {
        try {
            const sessions = getSavedSessions();
            const filteredSessions = sessions.filter(s => s.id !== sessionId);
            localStorage.setItem(sessionStorageKey, JSON.stringify(filteredSessions));

            if (currentSession?.id === sessionId) {
                setCurrentSession(null);
            }
        } catch (error) {
            console.error('删除会话失败:', error);
        }
    }, [currentSession]);

    /**
     * 获取保存的会话
     */
    const getSavedSessions = useCallback((): RAGChatSession[] => {
        try {
            const saved = localStorage.getItem(sessionStorageKey);
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('获取保存的会话失败:', error);
            return [];
        }
    }, []);

    /**
     * 创建知识库
     */
    const createKnowledgeBase = useCallback((name: string, description: string): KnowledgeBase => {
        const newKB: KnowledgeBase = {
            id: `kb_${Date.now()}`,
            name,
            description,
            documents: [],
            createdAt: new Date(),
            updatedAt: new Date(),
            isIndexed: false
        };

        setKnowledgeBases(prev => [...prev, newKB]);
        return newKB;
    }, []);

    /**
     * 选择知识库
     */
    const selectKnowledgeBase = useCallback((kbId: string) => {
        console.log('选择知识库:', kbId);
    }, []);

    /**
     * 导出聊天历史
     */
    const exportChatHistory = useCallback((): string => {
        const sessions = getSavedSessions();
        return JSON.stringify({
            sessions,
            knowledgeBases,
            exportDate: new Date().toISOString()
        }, null, 2);
    }, [knowledgeBases]);

    /**
     * 导入聊天历史
     */
    const importChatHistory = useCallback((data: string) => {
        try {
            const imported = JSON.parse(data);
            if (imported.sessions) {
                localStorage.setItem(sessionStorageKey, JSON.stringify(imported.sessions));
            }
            if (imported.knowledgeBases) {
                setKnowledgeBases(imported.knowledgeBases);
            }
        } catch (error) {
            console.error('导入聊天历史失败:', error);
            throw error;
        }
    }, []);

    /**
     * 获取源文档列表
     */
    const getSourceDocuments = useCallback((): string[] => {
        return ragState.sources || [];
    }, [ragState.sources]);

    // 初始化效果
    useEffect(() => {
        checkConnection();

        if (!currentSession) {
            startNewSession();
        }
    }, []);

    return {
        ragState,
        knowledgeBases,
        currentSession,
        isConnected,
        indexDocuments,
        loadAndIndexDocuments,
        clearIndex,
        query,
        stopQuery,
        startNewSession,
        loadSession,
        saveSession,
        deleteSession,
        createKnowledgeBase,
        selectKnowledgeBase,
        exportChatHistory,
        importChatHistory,
        getSourceDocuments,
        checkConnection
    };
} 