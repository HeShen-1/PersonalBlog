# 安全指南

## 🔒 安全措施概览

本项目实施了多层安全防护措施，确保用户数据安全和系统稳定性。

## 🛡️ 已实施的安全措施

### 1. API 密钥安全
- ✅ **环境变量管理**：所有敏感配置通过环境变量管理
- ✅ **服务端代理**：API请求通过服务端路由处理，避免客户端暴露密钥
- ✅ **客户端加密**：用户自定义API密钥在localStorage中进行基础加密存储
- ❌ **移除硬编码密钥**：已移除代码中的硬编码API密钥

### 2. 输入验证和数据清理
- ✅ **输入长度限制**：限制用户输入的最大长度
- ✅ **XSS防护**：HTML内容清理和转义
- ✅ **数据格式验证**：严格验证API请求数据格式
- ✅ **URL验证**：验证用户输入的URL格式

### 3. API 安全
- ✅ **请求限流**：防止API滥用和DDoS攻击
- ✅ **错误处理**：统一的错误处理，不暴露敏感信息
- ✅ **超时控制**：设置合理的请求超时时间
- ✅ **状态码处理**：正确处理各种HTTP状态码

### 4. 客户端安全
- ✅ **安全存储**：敏感数据加密存储到localStorage
- ✅ **内容安全策略**：防止XSS攻击
- ✅ **HTTPS强制**：生产环境强制使用HTTPS
- ✅ **依赖安全**：定期更新依赖包

## 🔧 环境配置

### 必需的环境变量

创建 `.env.local` 文件：

```bash
# OpenAI API 配置
OPENAI_API_KEY=your_openai_api_key_here
NEXT_PUBLIC_OPENAI_BASE_URL=https://api.openai.com/v1

# GitHub API 配置 (可选)
NEXT_PUBLIC_GITHUB_TOKEN=your_github_token_here

# 安全配置
NEXT_PUBLIC_ENABLE_API_KEY_ENCRYPTION=true
NEXT_PUBLIC_APP_ENV=production
```

### 环境变量说明

| 变量名 | 类型 | 说明 | 必需 |
|--------|------|------|------|
| `OPENAI_API_KEY` | 服务端 | OpenAI API密钥 | 是 |
| `NEXT_PUBLIC_OPENAI_BASE_URL` | 客户端 | OpenAI API基础URL | 否 |
| `NEXT_PUBLIC_GITHUB_TOKEN` | 客户端 | GitHub API Token | 否 |
| `NEXT_PUBLIC_ENABLE_API_KEY_ENCRYPTION` | 客户端 | 是否启用客户端加密 | 否 |

## 🚨 安全注意事项

### 1. API 密钥管理
- **永远不要**在代码中硬编码API密钥
- **使用环境变量**管理所有敏感配置
- **定期轮换**API密钥
- **监控API使用量**，及时发现异常

### 2. 部署安全
- **使用HTTPS**：生产环境必须使用HTTPS
- **设置安全头**：配置适当的HTTP安全头
- **定期更新**：保持依赖包和系统更新
- **备份策略**：制定数据备份和恢复计划

### 3. 用户数据保护
- **最小权限原则**：只收集必要的用户数据
- **数据加密**：敏感数据进行加密存储
- **定期清理**：清理过期的用户数据
- **隐私政策**：明确的数据使用政策

## 🔍 安全检查清单

### 部署前检查
- [ ] 所有API密钥通过环境变量配置
- [ ] 代码中无硬编码的敏感信息
- [ ] 启用HTTPS和安全头
- [ ] 配置适当的CORS策略
- [ ] 设置API限流和监控

### 定期安全维护
- [ ] 更新依赖包到最新版本
- [ ] 检查安全漏洞报告
- [ ] 监控API使用情况
- [ ] 备份重要数据
- [ ] 审计访问日志

## 🚀 安全最佳实践

### 1. 代码安全
```typescript
// ✅ 好的做法：使用环境变量
const apiKey = process.env.OPENAI_API_KEY

// ❌ 坏的做法：硬编码密钥
const apiKey = 'sk-your-api-key-here'
```

### 2. 输入验证
```typescript
// ✅ 好的做法：验证和清理输入
const sanitizedInput = XSSProtection.sanitizeInput(userInput, 1000)
const validation = InputValidator.validateRequired(sanitizedInput, '消息内容')

// ❌ 坏的做法：直接使用用户输入
const result = await callAPI(userInput)
```

### 3. 错误处理
```typescript
// ✅ 好的做法：不暴露敏感信息
catch (error) {
    console.error('内部错误:', error) // 只在服务端日志
    return { error: '服务暂时不可用' } // 用户看到的信息
}

// ❌ 坏的做法：暴露内部错误
catch (error) {
    return { error: error.message } // 可能暴露敏感信息
}
```

## 📞 安全问题报告

如果发现安全漏洞，请通过以下方式报告：

1. **邮件**：发送详细报告到项目维护者邮箱
2. **GitHub Issue**：创建私有安全问题报告
3. **紧急情况**：直接联系项目维护者

### 报告内容应包括：
- 漏洞详细描述
- 复现步骤
- 潜在影响评估
- 建议修复方案

## 🔄 安全更新

项目会定期进行安全更新：

- **依赖更新**：每月检查并更新依赖包
- **安全扫描**：使用自动化工具扫描漏洞
- **代码审计**：定期进行代码安全审计
- **渗透测试**：定期进行安全测试

## 📚 相关资源

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Next.js 安全指南](https://nextjs.org/docs/advanced-features/security-headers)
- [Node.js 安全最佳实践](https://nodejs.org/en/docs/guides/security/)
- [TypeScript 安全编码](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) 