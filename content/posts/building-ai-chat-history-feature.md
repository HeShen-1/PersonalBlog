---
title: "让AI拥有“记忆”：为你的Spring Boot聊天应用构建健壮的历史记录功能"
date: 2025-10-13
updated: 2025-10-13
description: "从数据库设计、后端API开发到前端状态管理，全过程分享如何为AI聊天应用设计并实现一套完整、可扩展的聊天历史功能。"
tags: ["Java","Spring Boot","AI","Full Stack","Software Design"]
category: "人工智能"
type: note
draft: false
cover: "/image/covers/building-ai-chat-history-feature.svg"
featured: true
---
## 前言

在任何一个现代聊天应用中，“历史记录”都是一项不可或缺的基础功能。对于AI助手类应用而言，它更是至关重要，因为它不仅记录了用户的请求，也保存了AI的“思考”和“回答”，构成了宝贵的用户交互数据。本文将以“法律智能助手”项目为蓝本，分享我们如何设计并实现一套完整、可扩展的聊天历史功能，涵盖从数据库设计、后端API开发到前端状态管理的全过程。

## 需求分析：用户需要怎样的“记忆”？

在动手编码之前，我们首先明确了聊天历史功能的核心用户故事（User Stories）：
-   **自动保存**: 系统需要自动保存我与AI的每一次完整对话，形成一个独立的会话。
-   **历史列表**: 我希望在界面上能清晰地看到我的历史会话列表，按时间倒序排列。
-   **加载与继续**: 我可以随时点击一个历史会话，查看完整的对话内容，并在此基础上继续提问。
-   **管理会话**: 我可以删除不需要的会话，也可以随时开启一个新的空白对话。

## 后端设计：构建数据的“骨架”

后端是聊天历史功能的地基，其核心在于设计一个合理的数据库模型和一套清晰的API。

### 1. 数据库 Schema 设计

我们设计了两张表来存储数据，实现了“会话”与“消息”的分离，这是一种常见且高效的设计模式。

**`chat_session` (聊天会话表)**: 存储每个对话的元信息。
```sql
CREATE TABLE chat_session (
    id VARCHAR(255) PRIMARY KEY, -- 会话ID (使用UUID保证唯一性)
    user_id BIGINT NOT NULL,      -- 关联的用户ID
    title VARCHAR(255) NOT NULL,    -- 会话标题 (默认为第一条用户消息)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**`chat_message` (聊天消息表)**: 存储每一条具体的消息。
```sql
CREATE TABLE chat_message (
    id BIGSERIAL PRIMARY KEY,      -- 消息ID
    session_id VARCHAR(255) NOT NULL, -- 关联的会话ID
    role VARCHAR(20) NOT NULL,      -- 角色 ('user' 或 'assistant')
    content TEXT NOT NULL,          -- 消息内容
    metadata JSONB,                 -- 元数据 (例如RAG的引用来源)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES chat_session(id) ON DELETE CASCADE
);
```
> **设计考量**：
> *   `session_id` 和 `user_id` 上都应建立索引以优化查询性能。
> *   使用 `ON DELETE CASCADE` 约束，可以保证在删除一个会话时，其下的所有消息都会被自动清除，简化了业务逻辑。
> *   `metadata` 字段使用 `JSONB` 类型，为未来存储更丰富的上下文信息（如工具调用、引文来源等）提供了极大的灵活性。

### 2. RESTful API 设计

我们在`UnifiedChatController`中添加了三个核心API端点来管理聊天历史。

| Method   | URL                                 | 描述              |
| :------- | :---------------------------------- | :-------------- |
| `GET`    | `/api/v1/chat/sessions`             | 获取当前认证用户的全部会话列表 |
| `GET`    | `/api/v1/chat/sessions/{sessionId}` | 获取指定会话的所有消息     |
| `DELETE` | `/api/v1/chat/sessions/{sessionId}` | 删除一个指定的会话及其所有消息 |

### 3. 服务层逻辑

我们创建了一个新的`ChatHistoryService`来封装所有与数据库交互的业务逻辑，并对`UnifiedChatController`进行了改造。

**核心流程**:
1.  **接收请求**: `UnifiedChatController`的`chatStream`方法接收到用户的聊天请求。请求体中包含`message`和**可选的`sessionId`**。
2.  **会话处理**:
    *   如果`sessionId`为空，说明这是一个新对话。`ChatHistoryService`会创建一个新的`ChatSession`记录，并用用户的`message`作为默认`title`。
    *   如果`sessionId`不为空，则验证该会话是否属于当前用户。
3.  **消息存储**:
    *   `ChatHistoryService`立即将用户的消息存入`chat_message`表，`role`为`user`。
    *   AI的流式回答在完全结束后，由`onComplete`回调触发，将完整的回答存入`chat_message`表，`role`为`assistant`。同时，更新`chat_session`的`updated_at`时间戳。

```java
// UnifiedChatController.java (简化逻辑)
public SseEmitter chatStream(ChatRequest request, Authentication authentication) {
    UserDetails user = (UserDetails) authentication.getPrincipal();
    
    // 确保会话存在，如果是新会话则创建
    String sessionId = chatHistoryService.ensureSession(
        request.getSessionId(), 
        user.getId(), 
        request.getMessage()
    );

    // 保存用户消息
    chatHistoryService.saveMessage(sessionId, "user", request.getMessage());

    // ... 调用AI服务 ...
    
    // 在AI服务的回调中保存助手消息
    aiService.stream(..., (fullResponse) -> {
        chatHistoryService.saveMessage(sessionId, "assistant", fullResponse);
    });
    
    // ... 返回SseEmitter ...
}
```
---
## 前端实现：让“记忆”活起来

前端的核心是构建一个响应式的UI，并使用状态管理工具来高效地处理数据流。

### 1. UI/UX 设计

我们在聊天界面的左侧增加了一个可折叠的侧边栏，用于展示历史会话列表。顶部是一个醒目的“+ 新建聊天”按钮，每个会话项都清晰地显示了标题和最后更新时间，并提供了一个删除按钮。

### 2. 状态管理 (Pinia)

我们创建了一个专门的Pinia Store (`chatHistory.ts`)来管理所有与聊天历史相关的状态，实现了UI与业务逻辑的解耦。

**核心State**:
-   `sessions: ChatSession[]`: 从后端获取的会话列表。
-   `activeSessionId: string | null`: 当前正在进行的会话ID。
-   `messages: ChatMessage[]`: 当前激活会话的消息列表。
-   `isLoading: boolean`: 用于控制加载状态的UI显示。

**核心Actions**:
-   `fetchSessions()`: 调用`GET /sessions` API，获取并更新`sessions`列表。
-   `loadSession(sessionId)`: 调用`GET /sessions/{sessionId}` API，获取消息并更新`messages`和`activeSessionId`。
-   `createNewSession()`: 将`activeSessionId`和`messages`重置为空，清空聊天窗口以开始新对话。
-   `deleteSession(sessionId)`: 调用`DELETE /sessions/{sessionId}` API，并在成功后从本地`sessions`列表中移除该项。

### 3. 组件交互逻辑

-   **应用加载时**: 自动调用`fetchSessions()`，填充侧边栏。
-   **点击“新建聊天”**: 调用`createNewSession()`。
-   **点击历史会话项**: 调用`loadSession(sessionId)`，聊天主窗口会响应式地更新并显示历史消息。
-   **发送消息**:
    *   如果`activeSessionId`为空，则这是新会话的第一条消息。发送API请求后，在收到回复时，再次调用`fetchSessions()`以在侧边栏显示这个新创建的会话。
    *   如果`activeSessionId`不为空，则将新消息和AI回复追加到当前的`messages`数组中。

## 结论

通过“会话-消息”分离的数据库模型、清晰的RESTful API以及响应式的前端状态管理，我们为“法律智能助手”构建了一套健壮且体验流畅的聊天历史功能。这套设计不仅满足了当前的核心需求，其良好的扩展性（如`metadata`字段）也为未来实现更复杂的AI记忆功能（如长期记忆、知识图谱关联等）打下了坚实的基础。实践证明，一个精心设计的历史记录功能，是提升AI应用用户粘性和专业性的关键一步。
