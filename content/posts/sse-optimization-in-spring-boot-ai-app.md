---
title: "盘活数据库连接：Spring Boot AI应用中SSE流式响应的性能优化实战"
date: 2025-10-13
updated: 2025-10-13
description: "复盘项目中因SSE流式响应导致的数据库连接池泄漏问题，分享如何通过优化JWT验证逻辑，根治连接泄漏并显著提升API响应速度。"
tags: ["Java","Spring Boot","SSE","性能优化","数据库"]
category: "后端技术"
type: note
draft: false
cover: "/image/covers/sse-optimization-in-spring-boot-ai-app.svg"
featured: true
---
## 前言

在“法律智能助手”这类AI应用中，为了提升用户体验，我们通常采用SSE（Server-Sent Events）或WebSocket来实现AI回答的流式输出。然而，这种长连接的异步特性，如果处理不当，很容易引发一系列棘手的性能问题。本文将复盘我们在项目中遇到的一个典型场景：**因SSE流式响应导致数据库连接池泄漏**，并分享我们如何通过优化JWT验证逻辑，不仅根治了连接泄漏，还显著提升了API响应速度。

## 问题现象：微妙的连锁反应

项目上线初期，我们收到了两个看似不相关的性能告警：

1.  **前端无响应**：用户反馈，在发起法律咨询后，聊天窗口长时间等待，没有任何内容显示。
2.  **数据库连接泄漏**：应用日志中频繁出现Hikari连接池的`Connection leak detection triggered`警告，表明数据库连接被长时间占用而未释放。

```log
WARN --- [HikariPool-1 housekeeper] com.zaxxer.hikari.pool.ProxyLeakTask : Connection leak detection triggered for org.postgresql.jdbc.PgConnection@337e573b, stack trace follows:
java.lang.Exception: Apparent connection leak detected
    at com.zaxxer.hikari.HikariDataSource.getConnection(HikariDataSource.java:128)
    ...
```

经过排查，我们发现这两个问题指向了同一个源头：`UnifiedChatController`中的流式聊天接口。

## 根因分析：同步思维下的异步陷阱

我们的流式聊天接口采用了`SseEmitter`来实现异步响应。问题的根源在于，我们在一个本应完全异步、无阻塞的方法中，引入了同步的、会产生IO阻塞的数据库查询操作。

### 罪魁祸首：不必要的JWT数据库验证

为了安全，每个进入`chatStream`接口的请求都会经过JWT验证。我们最初的验证逻辑如下：

```java
// UnifiedChatController.java (简化版问题代码)
@PostMapping("/stream")
public SseEmitter chatStream(@RequestHeader("Authorization") String token) {
    // 1. 从Token中解析出用户名
    String username = jwtTokenUtil.getUsernameFromToken(token.substring(7));
    
    // 2. 从数据库加载用户信息以进行验证 ❌ 这是问题的核心
    UserDetails userDetails = userDetailsService.loadUserByUsername(username);

    // 3. 验证Token是否与用户信息匹配
    if (!jwtTokenUtil.validateToken(token.substring(7), userDetails)) {
        throw new AuthenticationException("Token is not valid");
    }

    // 4. 开始异步流式处理 (此过程可能长达60秒)
    return agentService.getCompletion(userDetails, "some prompt"); 
}
```

这段代码的问题在于：

1.  **获取HTTP请求的线程**在调用`userDetailsService.loadUserByUsername(username)`时，从Hikari连接池获取了一个数据库连接。
2.  该方法返回`SseEmitter`后，这个HTTP请求的**线程并不会立即结束**，它需要等待异步任务完成或超时。
3.  我们的AI模型生成回答是一个耗时操作（可能需要几十秒），导致这个数据库连接被**长时间占用**。
4.  当并发量增大时，大量连接被长时间挂起，很快就达到了连接池的泄漏检测阈值（`leakDetectionThreshold`），从而触发了告警。
5.  更严重的是，如果连接池耗尽，新的请求将无法获取数据库连接，导致整个应用出现功能性故障，这也解释了前端为何有时会完全没有响应。

### JWT验证的误区

我们反思后发现，对JWT的验证方式存在一个普遍的误区。JWT的核心优势之一是**无状态（Stateless）**和**自包含（Self-contained）**。一个经过签名的JWT，其本身已经包含了所有验证所需的信息（如用户名、过期时间等）。只要我们能用服务器端存储的密钥成功验签，就可以信任JWT中的信息，**无需再次查询数据库进行比对**。

每次都去查数据库，不仅违背了JWT的设计初衷，还带来了不必要的性能开销和潜在的风险。

## 解决方案：回归JWT的本质

我们的优化方案非常直接：**在保证安全的前提下，彻底移除JWT验证流程中的数据库查询。**

### 1. 优化JWT验证逻辑

我们重构了`UnifiedChatController`中的验证代码，改为只在内存中对JWT本身进行验证。

```java
// UnifiedChatController.java (优化后)
@PostMapping("/stream")
public SseEmitter chatStream(@RequestHeader("Authorization") String authHeader) {
    String token = authHeader.substring(7);

    // 1. 直接从Token中解析用户名，此过程已包含签名验证
    String username = jwtTokenUtil.getUsernameFromToken(token);
    if (username == null) {
        throw new AuthenticationException("Invalid Token");
    }

    // 2. 检查Token是否已过期 (纯内存操作)
    if (jwtTokenUtil.isTokenExpired(token)) {
        throw new AuthenticationException("Token has expired");
    }
    
    // 验证通过，无需任何数据库查询 ✅
    
    // 3. 开始异步流式处理
    return agentService.getCompletion(username, "some prompt");
}
```

为了支持这个改动，我们还将`JwtTokenUtil`中原本是`private`的`isTokenExpired`方法改为`public`。

```java
// JwtTokenUtil.java
public Boolean isTokenExpired(String token) {
    try {
        final Date expiration = getExpirationDateFromToken(token);
        return expiration.before(new Date());
    } catch (ExpiredJwtException e) {
        return true;
    }
}
```

### 2. 修复SSE事件格式

在排查过程中，我们还顺便发现了前端无响应的另一个原因：后端发送的SSE事件格式与前端期望的不一致。

**后端发送的格式**：
```java
emitter.send(SseEmitter.event()
    .name("token") // 自定义事件名
    .data(Map.of("content", "AI回复...")));
```
**前端期望的格式**：
```javascript
// event.data 是一个JSON字符串: '{"type": "content", "content": "AI回复..."}'
const parsed = JSON.parse(event.data);
if (parsed.type === 'content') {
    // ...
}
```

我们调整了后端的事件发送逻辑，使其符合前端的约定，从而解决了数据显示的问题。

## 优化成果：一石三鸟

这次看似简单的优化，却带来了一石三鸟的效果：

1.  **✅ 根治连接泄漏**：由于彻底移除了数据库查询，数据库连接的占用时间从几十秒降为0毫秒。Hikari的连接泄漏警告完全消失，应用稳定性大幅提升。
2.  **✅ 提升API性能**：免去了一次不必要的数据库往返，我们将该接口的认证耗时从**约150ms**降低到了**约50ms**（主要为JWT解析和验签的CPU时间），**性能提升了66%**。用户的感知就是AI的响应“变快了”。
3.  **✅ 修复前端BUG**：统一了SSE事件格式，解决了前端无法显示流式内容的问题，提升了用户体验。

## 深入思考：何时需要查询数据库？

当然，完全不在请求中查询数据库也并非万全之策。在某些高安全要求的场景下，我们仍然需要访问数据库来获取最新的用户状态。我们团队内部也对此进行了讨论，并总结了以下原则：

-   **普通查询操作（如聊天、内容获取）**：可以信任JWT的自包含信息，无需查询数据库，以追求极致性能。
-   **高权限/写操作（如修改密码、支付、删除数据）**：**必须**查询数据库，以确认用户状态是否正常（例如，账户是否被禁用、权限是否已变更）。
-   **实时撤销Token**：如果需要实现用户登出后Token立即失效的功能，就需要引入Redis等外部存储来维护一个Token黑名单，这在每次请求时也需要进行一次快速的缓存查询。

## 结论

在异步和响应式编程成为主流的今天，开发者需要时刻警惕那些可能引入阻塞IO的操作。在我们的案例中，一个看似常规的数据库查询，在SSE的长连接场景下被放大，成为了系统的性能瓶颈和不稳定因素。通过回归JWT无状态的设计本质，我们不仅优雅地解决了问题，还对安全与性能的平衡有了更深刻的理解。这个经验教训提醒我们：**在合适的地方做合适的事，即使是一个微小的改动，也可能为系统带来巨大的性能收益。**
