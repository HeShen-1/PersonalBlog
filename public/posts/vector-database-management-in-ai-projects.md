
# AI项目踩坑实录：当两个向量表在同一个数据库中“狭路相逢”

## 前言

在快速迭代的AI项目中，我们经常会引入新的框架或库来增强系统能力。然而，技术栈的演进有时会留下一些“历史遗留问题”。本文将分享一个我们在“法律智能助手”项目中遇到的真实案例：由于并用Spring AI和LangChain4j两个框架，导致数据库中出现了两个功能相似但结构不同的向量表（`vector_store` 和 `langchain4j_embeddings`），并由此引发了一系列数据关联和维护上的困惑。这个过程揭示了在AI应用开发中，统一数据模型和进行规范化管理的重要性。

## 问题的起源：两个并行的世界

项目初期，我们使用Spring AI快速搭建了基础的RAG功能，它默认在PostgreSQL数据库中创建了一个名为`vector_store`的表来存储文本块的嵌入向量。

后来，为了实现更高级的RAG功能，我们引入了LangChain4j。在配置其`PgVectorEmbeddingStore`时，它又创建了另一个表：`langchain4j_embeddings`。

于是，我们的数据库中出现了这样的局面：

| 表名                     | 记录数 | 框架        | 实际使用 |
| ------------------------ | ------ | ----------- | -------- |
| `langchain4j_embeddings` | 70条   | LangChain4j | ✅ 正在使用 |
| `vector_store`           | 0条    | Spring AI   | ❌ 未使用   |

虽然`vector_store`表是空的，但它的存在本身就带来了困惑：
-   新来的开发人员不知道该用哪个表。
-   配置文件中同时存在两个表的配置，增加了维护成本。
-   我们甚至一度怀疑是否有数据写错了地方。

## 关键Bug：无法关联的元数据

真正的问题爆发在我们尝试实现一个“知识库文档关联向量数”的统计功能时。我们需要将主业务表`knowledge_documents`与向量表`langchain4j_embeddings`进行JOIN查询。

我们最初的SQL查询如下：

```sql
SELECT 
    k.id, 
    k.title, 
    COUNT(e.embedding_id) 
FROM 
    knowledge_documents k 
LEFT JOIN 
    langchain4j_embeddings e 
ON 
    k.source_file = e.metadata->>'original_filename' -- 尝试通过文件名关联
GROUP BY k.id, k.title;
```

**查询结果令人意外：0条记录！** 两个表无法关联起来。

经过一番排查，我们发现了元数据的不一致性，这是一个非常细微但致命的错误：
-   在`knowledge_documents`表中，我们存储的`source_file`字段是带有相对路径的完整文件名，例如：`uploads/law/环境保护法.pdf`。
-   而在`langchain4j_embeddings`表的`metadata` JSON字段中，我们当时只存入了不含路径的纯文件名`original_filename`，例如：`环境保护法.pdf`。

**`'uploads/law/环境保护法.pdf'` 当然不等于 `'环境保护法.pdf'`**，因此JOIN条件永远为假。

## 决策与解决方案

面对数据模型不统一和元数据不匹配的问题，我们评估了三个方案：

1.  **迁移到Spring AI（方案A）**: 将`langchain4j_embeddings`的数据迁移到`vector_store`，并重构所有代码以使用Spring AI的API。
    *   **优点**: 与Spring生态结合更紧密。
    *   **缺点**: 工作量巨大，需要编写复杂的数据迁移脚本和大量代码重构，风险高。

2.  **双表并行（方案B）**: 同时向两个表写入数据。
    *   **优点**: 无。
    *   **缺点**: 数据冗余、维护复杂、性能损耗，是最差的选择。

3.  **统一使用LangChain4j并修复元数据（方案C - 最终选择）**: 确立`langchain4j_embeddings`为唯一向量表，并修复元数据不匹配的问题。
    *   **优点**: 改动最小，风险最低，能快速解决当前问题。符合“小步快跑，快速迭代”的原则。

### 实施步骤

我们选择了方案C，并分两步走：

#### **第一步：修复元数据不匹配问题（立即执行）**

我们采取了“向前兼容”的策略，即在**不修改存量数据**的情况下，让新代码能够正确处理。我们修改了业务代码中进行关联和删除操作的部分，使其能够智能地处理文件名和文件路径。

**修改删除逻辑**:
在删除知识库文档时，我们需要同步删除其对应的向量数据。我们修改了删除方法，使其在执行SQL删除前，先从文件路径中提取出纯文件名。

```java
// KnowledgeBaseService.java
private int deleteVectorData(String sourceFile) {
    // 从 "uploads/law/环境保护法.pdf" 中提取 "环境保护法.pdf"
    String fileName = new File(sourceFile).getName();
    
    String sql = "DELETE FROM langchain4j_embeddings WHERE metadata->>'original_filename' = ?";
    
    return jdbcTemplate.update(sql, fileName);
}
```

**修改JOIN查询逻辑**:
在需要关联查询的地方，我们改为使用`knowledge_documents`表的`title`字段（它存储的是纯文件名）进行关联，解决了统计功能的问题。

```sql
SELECT 
    k.id, k.title, COUNT(e.embedding_id)
FROM knowledge_documents k
LEFT JOIN langchain4j_embeddings e 
    ON k.title = e.metadata->>'original_filename' -- 使用title字段匹配
GROUP BY k.id, k.title;
```

#### **第二步：规范化未来的数据写入（长期优化）**

为了防止未来再次出现类似问题，我们更新了文档上传和向量化的代码，在`metadata`中同时存入纯文件名和完整路径。

```java
// KnowledgeBaseService.java - 文档上传部分
Map<String, Object> metadata = new HashMap<>();
// 字段1: 纯文件名，用于显示和关联
metadata.put("original_filename", fileName); 
// 字段2: 完整源文件路径，用于追溯和未来的精确匹配
metadata.put("source_file", sourceFile); 

// ... 将文本块和这个丰富的metadata一同存入EmbeddingStore
```

### 第三步：清理无用资产

最后，我们清理了`application.yml`中关于Spring AI `vector_store`的配置，并在数据库中将`vector_store`表重命名为`vector_store_deprecated`，明确标记其为废弃状态。我们没有立即删除它，是作为一种安全备份，计划在几个版本迭代后，确认无任何影响再将其彻底删除。

## 总结与教训

这次“两个向量表”的踩坑经历，给我们带来了几点深刻的教训：

1.  **元数据是向量的“身份证”**: 向量本身只是高维空间中的一个点，真正使其具有业务价值的是与之关联的元数据。设计丰富、规范、一致的元数据结构，是RAG系统成功的基石。
2.  **警惕框架的“默认行为”**: 无论是Spring AI还是LangChain4j，它们都有自己的默认配置和表结构。在混合使用多个框架时，必须仔细审查并主动统一它们的配置，而不是任由它们各自为政。
3.  **数据模型应先行于业务代码**: 在引入新技术栈时，应首先花时间设计和统一数据模型，这能避免后期大量的、痛苦的代码重构。
4.  **小处着手，务实解决**: 面对历史遗留问题，不一定要推倒重来。像我们这样，通过小幅度的代码修改和未来的写入规范，用最小的代价解决了燃眉之急，是一种更务实的工程选择。

对于所有正在构建AI应用、特别是RAG系统的团队来说，花时间建立一套统一的、可扩展的向量数据管理规范，将会在项目的长期发展中带来巨大的回报。
