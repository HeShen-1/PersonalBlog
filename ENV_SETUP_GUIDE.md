# API连接失败解决方案

## 🚨 问题描述
AI助手显示"API连接失败"，这是因为缺少必要的环境变量配置。

## ✅ 解决步骤

### 1. 创建环境变量文件
在项目根目录（与`package.json`同级）创建 `.env` 文件：

```bash
# 在项目根目录创建 .env 文件
# Windows用户可以右键新建文本文档，然后重命名为 .env
# 注意：.env 文件没有扩展名
```

### 2. 配置基础环境变量
将以下内容复制到 `.env` 文件中：

```bash
# OpenAI API 配置
# 必需：OpenAI API 密钥
OPENAI_API_KEY=your_openai_api_key_here

# 可选：自定义API基础URL（如果使用代理服务）
OPENAI_BASE_URL=https://api.openai.com/v1

# 客户端可访问的OpenAI API基础URL
NEXT_PUBLIC_OPENAI_BASE_URL=https://api.openai.com/v1

# 应用配置
NEXT_PUBLIC_APP_ENV=development
```

### 3. 获取OpenAI API密钥

#### 选项1：官方OpenAI（推荐）
1. 访问 [OpenAI Platform](https://platform.openai.com/api-keys)
2. 注册/登录账户
3. 创建新的API密钥
4. 复制密钥并替换 `your_openai_api_key_here`

#### 选项2：第三方代理服务
如果无法访问官方API，可以使用兼容的代理服务：
```bash
# 示例：使用OpenAI-HK代理
OPENAI_API_KEY=your_proxy_api_key_here
OPENAI_BASE_URL=https://api.openai-hk.com/v1
```

### 4. 重启开发服务器
配置完成后，重启服务器使环境变量生效：

```bash
# 停止当前服务器（Ctrl+C）
# 然后重新启动
npm run dev
```

### 5. 验证配置
启动后，AI助手的状态指示器应该显示：
- ✅ 绿色："AI模型已连接"
- ❌ 红色：检查API密钥配置

## 🔧 高级配置（可选）

### DeepSeek API支持
如果要使用DeepSeek模型，添加以下配置：

```bash
# DeepSeek API 配置
DEEPSEEK_API_KEY=your_deepseek_api_key_here
DEEPSEEK_BASE_URL=https://api.deepseek.com/v1
NEXT_PUBLIC_DEEPSEEK_BASE_URL=https://api.deepseek.com/v1
```

### GitHub集成
如果要使用GitHub相关功能：

```bash
# GitHub Personal Access Token
NEXT_PUBLIC_GITHUB_TOKEN=your_github_token_here
```

## ⚠️ 安全提醒

1. **不要提交API密钥到Git**
   - `.env` 文件已在 `.gitignore` 中，不会被提交
   - 切勿在代码中硬编码API密钥

2. **保护API密钥**
   - 不要在公开场所分享API密钥
   - 定期轮换API密钥
   - 为API密钥设置使用限制

## 🛠️ 故障排除

### 常见问题

#### 1. 仍然显示"API连接失败"
- 检查 `.env` 文件是否在正确位置（项目根目录）
- 确认API密钥格式正确（通常以 `sk-` 开头）
- 重启开发服务器

#### 2. API密钥无效
- 检查密钥是否过期
- 确认密钥权限设置
- 联系API提供商确认账户状态

#### 3. 网络连接问题
- 检查网络连接
- 如果在国内，可能需要使用代理服务
- 确认防火墙设置

### 测试API连接
可以使用以下方法测试API配置：

```bash
# 使用curl测试（Linux/Mac/Windows PowerShell）
curl -X GET http://localhost:3000/api/chat-langchain

# 或在浏览器中访问
http://localhost:3000/api/chat-langchain
```

成功的响应应该包含 `"status": "ok"`。

## 📞 获取帮助

如果按照以上步骤仍无法解决问题：

1. 检查浏览器开发者工具的网络和控制台标签页
2. 查看服务器终端的错误日志
3. 确认所有依赖包已正确安装：`npm install`
4. 尝试清除缓存：`rm -rf .next && npm run dev`

## 📁 文件结构示例

```
PersonalBlog/
├── .env                    # 👈 环境变量文件（你需要创建）
├── .env.example           # 环境变量模板（如果存在）
├── .gitignore
├── package.json
├── app/
├── public/
└── ...
```

配置完成后，你的AI助手应该能够正常连接并工作！ 