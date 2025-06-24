import { NextRequest, NextResponse } from 'next/server'
import { getRAGService } from '../../utils/enhancedRAGService'



/**
 * POST - 处理RAG相关请求
 */
export async function POST(request: NextRequest) {
    try {
        const contentType = request.headers.get('content-type') || ''

        // 处理文件上传
        if (contentType.includes('multipart/form-data')) {
            return await handleFileUpload(request)
        }

        // 处理JSON请求
        const body = await request.json()
        const { action, ...params } = body

        const service = getRAGService()

        switch (action) {
            case 'query':
                return await handleQuery(service, params)

            case 'clear_index':
                return await handleClearIndex(service)

            case 'get_stats':
                return await handleGetStats(service)

            default:
                return NextResponse.json(
                    { error: `不支持的操作: ${action}` },
                    { status: 400 }
                )
        }
    } catch (error) {
        console.error('RAG API 错误:', error)
        return NextResponse.json(
            {
                error: '服务器内部错误',
                details: error instanceof Error ? error.message : '未知错误'
            },
            { status: 500 }
        )
    }
}

/**
 * GET - 获取RAG服务状态
 */
export async function GET() {
    try {
        const service = getRAGService()
        const stats = await service.getIndexStats()

        return NextResponse.json({
            status: 'ok',
            message: 'RAG服务运行正常',
            features: [
                'document_indexing',
                'semantic_search',
                'contextual_generation',
                'chat_history_support',
                'multiple_file_types'
            ],
            supported_document_types: ['pdf', 'txt', 'md', 'csv', 'json', 'docx'],
            stats,
            timestamp: new Date().toISOString()
        })
    } catch (error) {
        console.error('RAG 状态检查错误:', error)
        return NextResponse.json(
            { error: '服务不可用' },
            { status: 503 }
        )
    }
}



/**
 * 处理RAG查询
 */
async function handleQuery(service: any, params: any) {
    try {
        const { question, chatHistory = [] } = params

        if (!question) {
            throw new Error('查询问题不能为空')
        }

        console.log('处理RAG查询:', {
            question: question.substring(0, 100),
            hasHistory: chatHistory.length > 0
        })

        const startTime = Date.now()

        // 执行RAG查询
        const result = await service.query(question, chatHistory)

        const processingTime = Date.now() - startTime

        return NextResponse.json({
            success: true,
            question,
            answer: result.answer,
            sources: result.sources,
            confidence: result.confidence,
            metadata: {
                timestamp: new Date().toISOString(),
                processingTime,
                documentsUsed: result.retrievedDocs?.length || 0
            }
        })

    } catch (error) {
        console.error('RAG查询失败:', error)
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : '查询处理失败'
            },
            { status: 500 }
        )
    }
}

/**
 * 处理清空索引请求
 */
async function handleClearIndex(service: any): Promise<NextResponse> {
    try {
        await service.clearIndex()

        return NextResponse.json({
            success: true,
            message: '索引已清空'
        })
    } catch (error) {
        console.error('清空索引错误:', error)
        return NextResponse.json(
            {
                error: '清空索引失败',
                details: error instanceof Error ? error.message : '未知错误'
            },
            { status: 500 }
        )
    }
}



/**
 * 处理文件上传
 */
async function handleFileUpload(request: NextRequest) {
    try {
        const formData = await request.formData()
        const file = formData.get('file') as File

        if (!file) {
            throw new Error('未找到上传的文件')
        }

        console.log('处理文件上传:', file.name, file.type, file.size)

        // 使用增强的RAG服务加载文档
        const service = getRAGService()
        const documents = await service.loadDocument(file)

        // 索引文档
        await service.indexDocuments(documents)

        console.log(`成功加载并索引 ${documents.length} 个文档片段`)

        return NextResponse.json({
            success: true,
            message: '文件上传并索引成功',
            document: {
                id: `doc_${Date.now()}`,
                title: file.name,
                source: file.name,
                documentCount: documents.length,
                metadata: {
                    fileName: file.name,
                    fileType: file.type,
                    fileSize: file.size,
                    uploadTime: new Date().toISOString()
                }
            }
        })

    } catch (error) {
        console.error('文件上传失败:', error)
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : '文件上传处理失败'
            },
            { status: 500 }
        )
    }
}

/**
 * 获取索引统计信息
 */
async function handleGetStats(service: any): Promise<NextResponse> {
    try {
        const stats = await service.getIndexStats()

        return NextResponse.json({
            success: true,
            stats
        })
    } catch (error) {
        console.error('获取统计信息错误:', error)
        return NextResponse.json(
            {
                error: '获取统计信息失败',
                details: error instanceof Error ? error.message : '未知错误'
            },
            { status: 500 }
        )
    }
} 