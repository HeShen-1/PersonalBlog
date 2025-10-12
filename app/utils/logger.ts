/**
 * 日志工具函数
 * 在生产环境中自动禁用 console 输出，避免 ESLint 警告
 */

/**
 * 判断是否为开发环境
 */
const isDevelopment = process.env.NODE_ENV === 'development'

/**
 * 开发环境日志输出
 */
export const logger = {
    /**
     * 输出普通日志（仅开发环境）
     */
    log: (...args: any[]) => {
        if (isDevelopment) {
            // eslint-disable-next-line no-console
            console.log(...args)
        }
    },

    /**
     * 输出错误日志（仅开发环境）
     */
    error: (...args: any[]) => {
        if (isDevelopment) {
            // eslint-disable-next-line no-console
            console.error(...args)
        }
    },

    /**
     * 输出警告日志（仅开发环境）
     */
    warn: (...args: any[]) => {
        if (isDevelopment) {
            // eslint-disable-next-line no-console
            console.warn(...args)
        }
    },

    /**
     * 输出信息日志（仅开发环境）
     */
    info: (...args: any[]) => {
        if (isDevelopment) {
            // eslint-disable-next-line no-console
            console.info(...args)
        }
    },

    /**
     * 输出调试日志（仅开发环境）
     */
    debug: (...args: any[]) => {
        if (isDevelopment) {
            // eslint-disable-next-line no-console
            console.debug(...args)
        }
    }
}

