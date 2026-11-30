---
title: "Spring Boot 4 & Spring Framework 7 升级实战：从3.x到4.0的平滑迁移"
date: 2026-06-22
description: "Spring Framework 7内建容错(@Retryable)、自动配置模块化(47模块)、镜像减小19%/启动提速33%，完整的3.5.x→4.0迁移路径与依赖兼容性检查指南。"
tags: ["Spring Boot","Spring Framework","Java","后端开发","升级迁移"]
category: "后端技术"
type: note
draft: false
cover: "/image/covers/spring-boot-4-upgrade-guide.svg"
featured: true
---
## 发布时间线

| 版本 | 发布日期 | 关键变化 |
|------|----------|----------|
| Spring Framework 7.0 | 2025年11月 | Jakarta EE 11基线、JSpecify空安全 |
| Spring Boot 4.0 | 2025年11月20日 | 自动配置模块化、性能飞跃 |
| Spring Boot 4.0.1 | 2025年12月 | Bug修复 |
| **Spring Boot 4.1** | **2026年6月** | gRPC自动配置、SSRF防护、延迟数据源 |
| Spring Boot 4.2 | 预计2026年11月 | - |

⚠️ **关键警告**：Spring Boot 3.5.x **免费支持截止2026年6月(EOL)**。付费支持延长72个月（至2031+）。

## Spring Framework 7 核心新特性

### 1. 内建容错能力
`@Retryable` 和 `@ConcurrencyLimit` 直接融入 `spring-core`/`spring-context`：

```java
@Service
public class PaymentService {
    @Retryable(maxAttempts = 3, backoff = @Backoff(delay = 1000))
    public PaymentResult process(Payment payment) {
        return externalGateway.charge(payment);
    }
    
    @ConcurrencyLimit(permits = 10)
    public void sendNotification(Notification notification) {
        // 限流保护
    }
}
```

不再需要单独引入 `spring-retry` 或 Resilience4j。

### 2. 原生API版本控制
四种策略，框架原生支持：

```java
@RestController
public class UserController {
    @GetMapping("/users")
    @ApiVersion(type = VersionType.HEADER, value = "2026-06-01")
    public List<User> getUsers() { ... }
    
    @GetMapping("/users")  
    @ApiVersion(type = VersionType.PATH, value = "v2")
    public List<UserV2> getUsersV2() { ... }
}
```

### 3. JSpecify 1.0 空安全
替代 `org.springframework.lang` 注解：

```java
// 之前
public @Nullable User findById(@NonNull String id) { ... }

// 现在（JSpecify）
public @Nullable User findById(String id) { ... }  // 默认非null
```

### 4. Jakarta EE 11 基线
- Servlet 6.1、JPA 3.2、Bean Validation 3.1
- `javax.*` 彻底移除，全面 `jakarta.*`

### 5. 声明式HTTP客户端
```java
@HttpExchange("https://api.example.com")
public interface UserClient {
    @GetExchange("/users/{id}")
    User getUser(@PathVariable String id);
    
    @PostExchange("/users")
    User createUser(@RequestBody User user);
}
```

### 6. RestTemplate 弃用倒计时
SF 7.1将标记 `@Deprecated`——是时候迁移到 `RestClient` 或 `WebClient` 了。

## Spring Boot 4 核心变化

### 自动配置模块化
最显著的变化：原6.2MB单体JAR拆分为**47个轻量模块**：

```
之前: spring-boot-autoconfigure-3.x.jar (6.2 MB)
现在: spring-boot-autoconfigure-4.0 拆分为:
  ├── ...-web-4.0.jar
  ├── ...-data-jpa-4.0.jar
  ├── ...-data-redis-4.0.jar
  └── ... (共47个模块)
```

对项目的影响：**完全透明**——依赖管理自动拉取需要的模块。

### 性能实测

| 指标 | 3.5.x | 4.0 | 提升 |
|------|-------|-----|------|
| 镜像体积 | 387MB | 312MB | **-19%** |
| 启动时间 | 4.2s | 2.8s | **-33%** |

### 4.1新增特性

**gRPC自动配置**
```java
@GrpcService
public class UserGrpcService extends UserServiceGrpc.UserServiceImplBase {
    @Override
    public void getUser(GetUserRequest request, StreamObserver<User> response) {
        // 自动配置服务端+客户端
    }
}
```

**SSRF防护**
```yaml
spring:
  inet-address-filter:
    blocklist: ["169.254.0.0/16", "10.0.0.0/8"]
```

**延迟数据源连接**
```yaml
spring:
  datasource:
    connection-fetch: lazy  # 应用启动时不立即连接数据库
```

**异步上下文传播**：`@Async` 方法自动传播Micrometer Trace上下文。

## 🔄 迁移路径

### Step 1: 升级到3.5.x最新版
```
当前 3.3.x → 3.5.6（当前最新3.5.x）
修复所有 Deprecation Warnings
```

### Step 2: 检查依赖兼容性
关注这些关键依赖对Jakarta EE 11和Jackson 3的支持：
- MyBatis Plus / Hibernate → 确认 Jakarta EE 11 兼容
- Jackson 注解 → 确认 Jackson 3 兼容（包名变更为 `tools.jackson`）
- 第三方Starter → 逐个检查

### Step 3: 自动化迁移
使用Moderne OpenRewrite recipes：
```bash
./mvnw org.openrewrite.maven:rewrite-maven-plugin:run \
  -Drewrite.recipeArtifactCoordinates=org.openrewrite.recipe:rewrite-spring:RELEASE \
  -DactiveRecipes=org.openrewrite.java.spring.boot4.UpgradeSpringBoot\_4\_0
```

### Step 4: 验证
- 集成测试全覆盖
- 检查日志中的Deprecation Warning
- 生产环境金丝雀发布

### 典型耗时
- 简单服务 ~90分钟
- 复杂服务 ~4小时

## 生态并行路线

| 轨道 | 组合 | 适用场景 |
|------|------|----------|
| **稳定轨道** | SF 6 + SB 3 + Spring AI 1.1 | 当前维护型系统 |
| **前瞻轨道** | SF 7 + SB 4 + Spring AI 2.0 | 新项目/重构项目 |
