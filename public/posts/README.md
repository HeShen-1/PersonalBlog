# 博客文章管理指南

这个文件夹用于存储所有博客文章的 Markdown 文件。

## 📁 文件夹结构

```
public/posts/
├── README.md                      # 本文件
├── react-18-features.md           # React 18 新特性文章
├── spring-boot-microservices.md   # Spring Boot 微服务文章
├── ai-llm-integration.md          # AI 大模型集成文章
└── ...                            # 更多文章
```

## ✍️ 如何添加新文章

### 步骤 1: 创建 Markdown 文件

在 `public/posts/` 文件夹中创建一个新的 `.md` 文件，例如 `my-new-article.md`

### 步骤 2: 编写 Markdown 内容

使用标准的 Markdown 语法编写文章内容：

```markdown
# 文章标题

## 第一章节

这是文章的第一段内容...

### 子章节

- 列表项 1
- 列表项 2

## 第二章节

\`\`\`typescript
// 代码示例
const greeting = "Hello, World!";
console.log(greeting);
\`\`\`
```

### 步骤 3: 更新 blogData.ts

在 `app/data/blogData.ts` 文件的 `mockBlogPosts` 数组中添加文章元数据：

```typescript
{
    id: '10',  // 唯一ID
    title: '我的新文章标题',
    excerpt: '文章摘要，简短描述文章内容...',
    author: {
        name: 'River',
        avatar: '/image/ico/R.png'
    },
    publishDate: '2024-01-20',
    tags: ['标签1', '标签2', '标签3'],
    coverImage: 'https://images.unsplash.com/photo-xxxx',
    viewCount: 0,
    likeCount: 0,
    commentCount: 0,
    readTime: 10,
    category: '技术分类',
    featured: false,
    status: 'published',
    markdownFile: '/posts/my-new-article.md'  // 指向你的MD文件
}
```

## 🎨 Markdown 支持的功能

### 标题层级

```markdown
# H1 标题
## H2 标题
### H3 标题
#### H4 标题
##### H5 标题
###### H6 标题
```

### 文本格式

```markdown
**粗体文本**
*斜体文本*
`行内代码`
~~删除线~~
```

### 列表

```markdown
- 无序列表项 1
- 无序列表项 2
  - 嵌套列表项

1. 有序列表项 1
2. 有序列表项 2
```

### 代码块

````markdown
```javascript
function hello() {
    console.log("Hello, World!");
}
```
````

支持的语言：javascript, typescript, python, java, bash, sql, yaml, json 等

### 表格

```markdown
| 列1 | 列2 | 列3 |
|-----|-----|-----|
| 数据1 | 数据2 | 数据3 |
| 数据4 | 数据5 | 数据6 |
```

### 引用

```markdown
> 这是一段引用文本
> 可以多行显示
```

### 链接和图片

```markdown
[链接文本](https://example.com)
![图片描述](https://example.com/image.jpg)
```

## 🔧 技术特性

### 自动目录生成

系统会自动从 Markdown 文件中提取所有标题（H1-H6），生成文章目录导航。

### 代码高亮

使用 `highlight.js` 自动为代码块添加语法高亮。

### 响应式设计

- 大屏幕：左侧显示目录，右侧显示文章
- 小屏幕：目录隐藏，全屏显示文章

### 滚动高亮

阅读文章时，目录会自动高亮当前阅读的章节。

### 锚点跳转

点击目录项可以平滑滚动到对应章节。

## 📝 最佳实践

1. **文件命名**：使用小写字母和连字符，如 `react-18-features.md`
2. **标题结构**：保持清晰的标题层级，便于目录生成
3. **代码示例**：为代码块指定语言，获得更好的语法高亮
4. **图片资源**：建议使用外部图床或放在 `public/image/` 文件夹
5. **内容长度**：合理控制文章长度，保持可读性

## 🚀 示例文章

参考以下现有文章作为模板：

- `react-18-features.md` - 技术教程类文章
- `spring-boot-microservices.md` - 架构实践类文章
- `ai-llm-integration.md` - API 集成类文章

## 📧 需要帮助？

如果在添加文章时遇到问题，请查看项目文档或联系维护者。

---

**Happy Writing! 📚**

