# Mermaid 图表测试

这是一个测试文章，用于验证 Mermaid 图表渲染功能。

## 流程图示例

下面是一个简单的流程图：

```mermaid
graph TD
    A[开始] --> B{是否需要登录?}
    B -->|是| C[用户登录]
    B -->|否| D[直接访问]
    C --> E[验证身份]
    E --> F{验证成功?}
    F -->|是| G[进入系统]
    F -->|否| C
    D --> G
    G --> H[结束]
```

## 时序图示例

下面是一个用户登录的时序图：

```mermaid
sequenceDiagram
    participant U as 用户
    participant F as 前端
    participant B as 后端
    participant D as 数据库

    U->>F: 输入用户名密码
    F->>B: 发送登录请求
    B->>D: 查询用户信息
    D-->>B: 返回用户数据
    B->>B: 验证密码
    alt 验证成功
        B-->>F: 返回 JWT Token
        F-->>U: 登录成功
    else 验证失败
        B-->>F: 返回错误信息
        F-->>U: 提示登录失败
    end
```

## 类图示例

下面是一个简单的类图：

```mermaid
classDiagram
    class User {
        -Long id
        -String username
        -String password
        -String email
        +login()
        +logout()
        +register()
    }
    
    class BlogPost {
        -Long id
        -String title
        -String content
        -Date publishDate
        +publish()
        +edit()
        +delete()
    }
    
    class Comment {
        -Long id
        -String content
        -Date createTime
        +add()
        +delete()
    }
    
    User "1" --> "*" BlogPost : 撰写
    User "1" --> "*" Comment : 发表
    BlogPost "1" --> "*" Comment : 包含
```

## 甘特图示例

项目开发进度计划：

```mermaid
gantt
    title 个人博客开发计划
    dateFormat  YYYY-MM-DD
    section 前端开发
    页面设计           :a1, 2024-01-01, 7d
    组件开发           :a2, after a1, 14d
    功能集成           :a3, after a2, 7d
    section 后端开发
    API设计            :b1, 2024-01-01, 5d
    数据库设计         :b2, after b1, 5d
    接口开发           :b3, after b2, 10d
    section 测试部署
    功能测试           :c1, after a3, 7d
    性能优化           :c2, after c1, 5d
    部署上线           :c3, after c2, 3d
```

## 状态图示例

文章审核流程：

```mermaid
stateDiagram-v2
    [*] --> 草稿
    草稿 --> 待审核: 提交审核
    待审核 --> 已发布: 审核通过
    待审核 --> 草稿: 审核不通过
    已发布 --> 已归档: 归档
    已归档 --> [*]
    草稿 --> [*]: 删除
```

## Git 分支图示例

```mermaid
gitGraph
    commit id: "Initial commit"
    branch develop
    checkout develop
    commit id: "Add user module"
    commit id: "Add blog module"
    branch feature/mermaid
    checkout feature/mermaid
    commit id: "Add Mermaid support"
    commit id: "Add MermaidBlock component"
    checkout develop
    merge feature/mermaid
    checkout main
    merge develop tag: "v1.0.0"
    commit id: "Hotfix: Fix rendering bug"
```

## 实体关系图示例

```mermaid
erDiagram
    USER ||--o{ BLOG_POST : creates
    USER ||--o{ COMMENT : writes
    BLOG_POST ||--o{ COMMENT : contains
    BLOG_POST ||--o{ TAG : has
    
    USER {
        bigint id PK
        string username
        string email
        datetime create_time
    }
    
    BLOG_POST {
        bigint id PK
        bigint user_id FK
        string title
        text content
        datetime publish_date
    }
    
    COMMENT {
        bigint id PK
        bigint user_id FK
        bigint post_id FK
        text content
        datetime create_time
    }
    
    TAG {
        bigint id PK
        string name
    }
```

## 饼图示例

技术栈使用占比：

```mermaid
pie title 项目技术栈占比
    "React/Next.js" : 35
    "TypeScript" : 25
    "Spring Boot" : 20
    "MySQL" : 10
    "Redis" : 5
    "其他" : 5
```

## 普通代码块测试

确保普通代码块仍然正常显示：

```typescript
interface User {
    id: number
    username: string
    email: string
}

async function fetchUser(id: number): Promise<User> {
    const response = await fetch(`/api/users/${id}`)
    return response.json()
}
```

```java
@Service
public class UserService {
    @Autowired
    private UserMapper userMapper;
    
    public User getUserById(Long id) {
        return userMapper.selectById(id);
    }
}
```

以上就是 Mermaid 图表的各种示例，你可以点击"查看代码"按钮查看原始的 Mermaid 代码，也可以点击"复制代码"按钮复制代码内容。

