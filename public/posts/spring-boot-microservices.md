# Spring Boot 3.x 微服务架构最佳实践

## 引言

Spring Boot 3.x 是 Spring 生态系统的重大升级，带来了对 Java 17+ 的支持、原生镜像、改进的可观测性等特性。本文将介绍如何使用 Spring Boot 3.x 构建企业级微服务架构。

## 技术栈选型

### 核心框架

- **Spring Boot 3.x**：核心框架
- **Spring Cloud 2022.x**：微服务治理
- **MyBatis-Plus**：数据持久化
- **Redis**：分布式缓存
- **RabbitMQ**：消息队列
- **Nacos**：服务注册与配置中心

### 基础设施

| 组件 | 版本 | 用途 |
|------|------|------|
| JDK | 17+ | 运行环境 |
| MySQL | 8.0+ | 数据存储 |
| Redis | 7.0+ | 缓存 |
| Docker | 20.x+ | 容器化 |

## 项目结构设计

### 多模块结构

```bash
microservice-parent/
├── common/                    # 公共模块
│   ├── common-core/          # 核心工具类
│   ├── common-web/           # Web通用配置
│   └── common-security/      # 安全认证
├── api/                      # API接口定义
│   ├── user-api/
│   └── order-api/
├── services/                 # 业务服务
│   ├── user-service/         # 用户服务
│   ├── order-service/        # 订单服务
│   └── payment-service/      # 支付服务
└── gateway/                  # 网关服务
```

## 服务注册与发现

### Nacos 配置

**application.yml 配置：**

```yaml
spring:
  application:
    name: user-service
  cloud:
    nacos:
      discovery:
        server-addr: localhost:8848
        namespace: dev
        group: DEFAULT_GROUP
        metadata:
          version: 1.0.0
          region: cn-east
      config:
        server-addr: localhost:8848
        file-extension: yaml
        namespace: dev
        group: DEFAULT_GROUP
        refresh-enabled: true
```

### 服务提供者

```java
/**
 * 用户服务启动类
 * 
 * @author River
 */
@SpringBootApplication
@EnableDiscoveryClient
@EnableFeignClients
public class UserServiceApplication {
    
    public static void main(String[] args) {
        SpringApplication.run(UserServiceApplication.class, args);
    }
}
```

## 配置管理

### Nacos 配置中心

创建配置文件 `user-service-dev.yaml`：

```yaml
# 数据源配置
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/user_db
    username: root
    password: ${DB_PASSWORD}
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      minimum-idle: 5
      maximum-pool-size: 20
      connection-timeout: 30000

# Redis 配置
  redis:
    host: localhost
    port: 6379
    password: ${REDIS_PASSWORD}
    database: 0
    lettuce:
      pool:
        max-active: 8
        max-idle: 8
        min-idle: 0

# MyBatis-Plus 配置
mybatis-plus:
  mapper-locations: classpath*:/mapper/**/*.xml
  type-aliases-package: com.example.user.entity
  configuration:
    map-underscore-to-camel-case: true
    log-impl: org.apache.ibatis.logging.slf4j.Slf4jImpl
```

## API 网关

### Gateway 配置

```yaml
spring:
  cloud:
    gateway:
      routes:
        # 用户服务路由
        - id: user-service
          uri: lb://user-service
          predicates:
            - Path=/api/users/**
          filters:
            - StripPrefix=1
            - name: RequestRateLimiter
              args:
                redis-rate-limiter:
                  replenishRate: 10
                  burstCapacity: 20
```

## 分布式事务

### Seata 集成

```java
/**
 * 订单服务
 * 使用 Seata 实现分布式事务
 */
@Service
@Slf4j
public class OrderService {
    
    @Resource
    private OrderMapper orderMapper;
    
    @Resource
    private InventoryServiceClient inventoryClient;
    
    @Resource
    private PaymentServiceClient paymentClient;
    
    /**
     * 创建订单
     * 使用 @GlobalTransactional 开启全局事务
     */
    @GlobalTransactional(name = "create-order", rollbackFor = Exception.class)
    public OrderVO createOrder(OrderCreateDTO orderDTO) {
        log.info("开始创建订单: {}", orderDTO);
        
        // 1. 创建订单记录
        Order order = buildOrder(orderDTO);
        orderMapper.insert(order);
        
        // 2. 扣减库存
        Result<Void> inventoryResult = inventoryClient
            .deductInventory(orderDTO.getProductId(), orderDTO.getQuantity());
        if (!inventoryResult.isSuccess()) {
            throw new BusinessException("库存扣减失败");
        }
        
        // 3. 扣减余额
        Result<Void> paymentResult = paymentClient
            .deductBalance(orderDTO.getUserId(), orderDTO.getTotalAmount());
        if (!paymentResult.isSuccess()) {
            throw new BusinessException("余额扣减失败");
        }
        
        log.info("订单创建成功: {}", order.getId());
        return convertToVO(order);
    }
}
```

## 最佳实践总结

### 设计原则

1. **单一职责**：每个服务专注于单一业务领域
2. **服务自治**：服务拥有独立的数据库和部署单元
3. **API 优先**：先设计 API 接口，再实现服务
4. **无状态设计**：服务实例不保存状态信息
5. **故障隔离**：通过熔断、降级实现故障隔离

### 开发建议

> 💡 **提示**：在微服务架构中，日志、监控、追踪是三大支柱，务必做好相关配置。

- ✅ 统一的错误处理和响应格式
- ✅ 完善的日志记录
- ✅ 全面的单元测试和集成测试
- ✅ 详细的 API 文档
- ✅ 健康检查端点

## 总结

Spring Boot 3.x 为构建微服务提供了强大的支持。通过合理的架构设计和技术选型，我们可以构建出高可用、可扩展的微服务系统。

关键要点：

- 服务注册与发现
- 配置集中管理
- API 网关统一入口
- 分布式追踪与监控
- 容错与降级机制
- 分布式事务处理

---

*本文示例代码可在 GitHub 上找到完整实现。*

