# RAG 知识库创建详解
我们接下来用一个示例逐一详解如何用 LangChain 提供的工具创建一个知识库，并进行检索增强生成（RAG）

##  文档处理与向量库创建
###  加载文档
LangChain 提供了多种文档加载器（Document Loader）。它们可将各种文档加载成 Documents 对象，以便后续处理。

```python
from langchain_community.document_loaders import TextLoader

loader = TextLoader(file_path)
docs = loader.load()

print(docs)
# [Document(page_content='\n\nWhat I Worked On\n\nFebruary 2021\n\nBefore college the two main things ……', metadata={'source': 'paul_graham_essay.txt'})]

len(docs)
# 1
```
在这里，我们使用的是 TextLoader（Reference），你可以看到，它将整个文档加载成一个 Document 对象。

### 拆分文档
接下来，我们可使用 LangChain 提供的文档拆分功能，将文档拆分成一系列片段，以便后续处理。在代码中，我们设定了多个拆分参数。

```python
from langchain.text_splitter import CharacterTextSplitter

text_splitter = CharacterTextSplitter(
    separator="\n\n",
    chunk_size=500,
    chunk_overlap=200,
    length_function=len,
    is_separator_regex=False,
)

texts = text_splitter.split_documents(docs)

len(texts)
# 157
```
如上，我们使用 CharacterTextSplitter 拆分器，采用两个分行\n\n作为作为分隔符，并要求将长度拆分为 500 个字符一块。在这里，我们得到的是一个有着 157 个 Documents 元素的列表。

###  嵌入与存入向量库
接下来包括两步：首先，我们将 Documents 嵌入（Embedding）成向量，然后，将向量存入向量数据库，以备后续检索。借用 LangChain 的工具，我们可以一次性完成两个步骤：

```python
from langchain_community.vectorstores import Chroma
from langchain_openai.embeddings import OpenAIEmbeddings

vectorstore = Chroma.from_documents(
    documents=texts,
    embedding=OpenAIEmbeddings(),
)
```
这里，我们采用 OpenAI 的 Embedding 服务，并将向量存储到 Chroma 向量数据库。我们得到的是一个 vectorstore。

###  向量库查询
有了 vectorstore 之后，我们可以进行相似性查询：

```python
query="what happened after the author switched to AI?"
results = vectorstore.similarity_search(query)

len(results)
#4，缺省检索出四个相关文档片段。
```
### 向量库：存储与载入
以下两步是可选的，我们可将 vectorstore 存储，然后下次就不必再次进行嵌入。参考文档：langchain chroma

```python
from langchain_community.vectorstores import Chroma
from langchain_openai.embeddings import OpenAIEmbeddings

# save to disk
vectorstore = Chroma.from_documents(
    documents=texts,
    embedding=OpenAIEmbeddings(),
    persist_directory="./chroma_db"
)
```

```python
# load from disk
newdb = Chroma(
        persist_directory="./chroma_db",
        embedding_function=OpenAIEmbeddings(),)

query="what happened after the author switched to AI?"
results = newdb.similarity_search(query)

len(results)
#4
```


## 从向量库中检索
LangChain 的封装让向量库检索很便捷，如下：

```python
retriever = vectorstore.as_retriever()  # 将向量库设定为 retreiver

query="what happened after the author switched to AI?"

results = retriever.get_relevant_documents(query)

len(results)
#4

for doc in results:
  print(doc)

# page_content="I couldn't have put this into words when I was 18. All I knew at the time was that I kept taking philosophy courses and they kept being boring. So I decided to switch to AI." metadata={'source': 'paul_graham_essay.txt'}……
```
如上所示，我们可用相似性搜索从向量库中匹配文档，缺省为匹配 4 个文档片段。我们可以配置搜索参数 k 来调整数量。

```python
retriever = vectorstore.as_retriever(search_kwargs={"k": 2})
```
实际上，在使用 LangChain 时，我们不必显式地做相似检索这一步，而可以调用链中一并设置。

## RAG调用链

在使用 RAG 时，我们将提问和文档片段组织成提示语，然后提交给 LLM 去进行生成。在使用 LangChain 时，调用链的结构如下:

```mermaid
flowchart TB
    A[Question] --> B[RunnableParallel]
    B --> C[Retriever]
    B --> D[RunnablePassThrough]
    C -->|context=retrieved docs| E[PromptTemplate]
    D -->|question=Question| E
    E -->|PromptValue| F[ChatModel]
    F -->|ChatMessage| G[StrOutputParser]
    G -->|String| H[Result]
```

代码如下:
```python
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnableParallel, RunnablePassthrough
from langchain_openai.chat_models import ChatOpenAI
from langchain_openai.embeddings import OpenAIEmbeddings

template = """Answer the question based only on the following context:
{context}

Question: {question}
"""
prompt = ChatPromptTemplate.from_template(template)
model = ChatOpenAI()
output_parser = StrOutputParser()

setup_and_retrieval = RunnableParallel(
    {"context": retriever, "question": RunnablePassthrough()}
)
chain = setup_and_retrieval | prompt | model | output_parser
```

调用与结果
```python
chain.invoke("where did harrison work?")
# Harrison worked at Kensho.
```

调用过程解释如下：

1. 提问被两路并行运行。其中一路去进行检索，结果作为`context`。另一路用`RunnablePassthrough()`，作为`question`
2. 它们被输入提示语模板，形成给 LLM 的提示语。
3. 模型返回后，解析为字符串。
