---
title: "Redis 缓存策略与分布式锁实现"
date: 2025-07-02
description: "Redis 在现代应用架构中扮演重要角色，本文详细讲解 Redis 的缓存策略选择、分布式锁实现方案以及常见的性能优化技巧。"
tags: ["Redis","缓存","分布式","NoSQL"]
category: "数据库"
type: note
draft: false
cover: "/image/covers/redis-caching-and-distributed-locks.svg"
---
## 引言

Redis 是一个高性能的内存键值数据库，在现代 Web 架构中扮演着至关重要的角色。Redis 7.x 版本带来了许多重要的新特性，包括 Hash 字段过期、BFLOAT16/FLOAT16 数据类型等 AI 相关优化。本文将深入探讨 Redis 7.x 的核心应用场景：缓存策略和分布式锁的实现方案，并分析其优缺点和最佳实践。

## 缓存策略

合理的缓存策略可以显著降低数据库负载，提升应用响应速度。

### 缓存更新策略

1. **Cache-Aside (旁路缓存)**

    这是最常见的缓存策略。
    -   **读操作**：先从缓存读取数据，如果缓存未命中，则从数据库加载数据，然后将数据写入缓存，最后返回给应用。
    -   **写操作**：直接更新数据库，然后 **删除** 缓存。

    ```typescript
    // 读操作
    async function getUser(userId: string) {
      const cachedUser = await redis.get(`user:${userId}`);
      if (cachedUser) {
        return JSON.parse(cachedUser);
      }
      
      const user = await db.user.find({ id: userId });
      if (user) {
        await redis.set(`user:${userId}`, JSON.stringify(user), 'EX', 3600);
      }
      return user;
    }

    // 写操作
    async function updateUser(userId: string, data: any) {
      const result = await db.user.update({ id: userId, ...data });
      await redis.del(`user:${userId}`); // 删除缓存
      return result;
    }
    ```
    > **为什么是删除缓存而不是更新缓存？**
    > 1.  **懒加载**：只有在下次读取时才加载数据，避免了写操作时更新一个可能永远不会被读取的缓存。
    > 2.  **数据一致性**：在高并发场景下，先更新数据库再更新缓存可能会导致数据不一致（双写问题）。而删除缓存则能更好地保证最终一致性。

2. **Read-Through / Write-Through (读穿透 / 写穿透)**

    这种模式将缓存和数据库的操作封装在一起，应用本身只与缓存交互。
    -   **Read-Through**：当缓存未命中时，由缓存服务自身负责从数据库加载数据。
    -   **Write-Through**：写操作会同时更新缓存和数据库。

3. **Write-Back (回写)**

    所有写操作都直接写入缓存，缓存会异步地将数据批量写入数据库。这种策略写入性能极高，但有数据丢失的风险。

### 缓存问题与解决方案

-   **缓存穿透**：查询一个不存在的数据，导致每次请求都直接打到数据库。
    -   **解决方案**：
        1.  **缓存空值**：如果查询结果为空，也将这个空结果缓存起来，并设置一个较短的过期时间。
        2.  **布隆过滤器**：在缓存层前增加一个布隆过滤器，快速判断一个 key 是否可能存在。

-   **缓存击穿**：一个热点 Key 在失效的瞬间，大量并发请求同时访问这个 Key，导致请求全部打到数据库。
    -   **解决方案**：
        1.  **分布式锁**：在缓存未命中时，获取一个分布式锁，只有获取到锁的线程才能去查询数据库和回写缓存。
        2.  **热点数据永不过期**：对热点数据不设置过期时间，通过后台任务定时更新。

-   **缓存雪崩**：大量的缓存 Key 在同一时间集体失效，导致所有请求瞬间涌向数据库，造成数据库压力剧增。
    -   **解决方案**：
        1.  **随机化过期时间**：在基础过期时间上增加一个随机值，避免集中失效。
        2.  **多级缓存**：使用本地缓存 + 分布式缓存的多级策略。
        3.  **服务降级/熔断**：当数据库压力过大时，暂时牺牲非核心业务，返回预设值或错误信息。

## 分布式锁

在分布式系统中，我们需要一种机制来保证多个节点对共享资源的互斥访问。

### 基于 SETNX 的实现

`SETNX` (SET if Not eXists) 是实现分布式锁的基础。

```typescript
// 尝试获取锁
async function acquireLock(lockKey: string, requestId: string, expireTime: number): Promise<boolean> {
  const result = await redis.set(lockKey, requestId, 'EX', expireTime, 'NX');
  return result === 'OK';
}

// 释放锁 (Lua 脚本保证原子性)
const releaseLockScript = `
  if redis.call("get", KEYS[1]) == ARGV[1] then
    return redis.call("del", KEYS[1])
  else
    return 0
  end
`;
async function releaseLock(lockKey: string, requestId: string): Promise<boolean> {
  const result = await redis.eval(releaseLockScript, 1, lockKey, requestId);
  return result === 1;
}
```
> **为什么要用 Lua 脚本释放锁？**
> `GET` 和 `DEL` 是两个操作，如果不在一个原子操作中执行，可能会误删其他客户端获取的锁。例如，客户端 A 获取锁后发生长时间 GC，锁过期自动释放。客户端 B 获取了锁。此时客户端 A 从 GC 中恢复，执行 `DEL` 操作，就会把客户端 B 的锁给释放掉。

### Redlock 算法

为了解决单点故障问题，Redis 作者提出了 Redlock 算法，它在多个独立的 Redis 实例上获取锁。然而，Redlock 的可靠性在分布式系统领域存在争议，实现复杂，不推荐在大多数场景下使用。

### 推荐方案：Redisson

对于 Java 应用，强烈推荐使用 Redisson 客户端。它提供了功能完善且经过生产验证的分布式锁实现，内置了锁续期（看门狗）机制，避免了锁因业务执行时间过长而过期的问题。

### Redis 7.4 新特性

Redis 7.4 引入了多项重要更新：

#### 1. Hash 字段过期支持

```typescript
import Redis from 'ioredis';
const redis = new Redis();

// 设置 Hash 字段的过期时间
await redis.hset('user:1001', { name: 'River', age: '25' });
await redis.hexpire('user:1001', 3600, 'FIELDS', 'age'); // 1小时后age字段过期

// 查看字段剩余 TTL
const ttl = await redis.h ttl('user:1001', 'age');
```

#### 2. AI 工作负载优化 - BFLOAT16/FLOAT16

```typescript
// 存储向量嵌入时使用更高效的格式
await redis.set('embedding:1', Buffer.from(vector), 'BFLOAT16');
await redis.set('embedding:2', Buffer.from(vector), 'FLOAT16');

// 优势：
// - 内存使用减少50%
// - 降低AI应用的延迟
// - 向量搜索性能提升
```

#### 3. 时序数据插入过滤

```typescript
// 配置时序数据插入过滤器，忽略微小变化
await redis.ts.add('sensor:temperature', '*', 25.5, {
  RETENTION: 86400000, // 保留24小时
  ENCODING: 'COMPRESSED',
  DUPLICATE_POLICY: 'FILTER' // 过滤微小变化
});
```

#### 4. 简化的二级索引

```typescript
// 使用新的 TAG 索引类型
await redis.ft.create('idx:users', {
  ON: 'HASH',
  PREFIX: 'user:',
  SCHEMA: {
    name: 'TEXT',
    status: 'TAG' // TAG 索引更高效
  }
});
```

## 总结

- **缓存**：
    - 优先选择 **Cache-Aside** 模式，并采用 **删除缓存** 的策略保证数据一致性。
    - 必须处理 **缓存穿透、击穿、雪崩** 这三大问题。
- **分布式锁**：
    - 基于 `SETNX` 和 **Lua 脚本** 是实现分布式锁的基础。
    - 使用成熟的客户端库（如 **Redisson**）是更安全、更可靠的选择。
- **Redis 7.4 升级建议**：
    - ✅ 利用 Hash 字段过期实现更精细的缓存控制
    - ✅ 使用 BFLOAT16/FLOAT16 优化 AI 向量存储
    - ✅ 配置时序数据过滤减少存储开销
    - ✅ 采用 TAG 索引提升查询性能

合理地利用 Redis 的缓存和分布式锁功能，可以极大地提升系统的性能和稳定性，是构建大规模分布式应用的必备技能。
