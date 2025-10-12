# Docker 容器化部署完全指南：从开发到生产

## 引言

Docker 已经成为现代软件开发的基石，它通过容器化技术解决了“在我机器上可以运行”的经典难题。本指南将带你走过使用 Docker 进行应用容器化的完整流程，从本地开发环境的搭建，到最终将应用部署到生产环境。

## Docker 核心概念

在开始之前，我们先快速回顾一下 Docker 的几个核心概念：

-   **镜像 (Image)**：一个只读的模板，包含了运行应用所需的所有内容：代码、运行时、库、环境变量和配置文件。
-   **容器 (Container)**：镜像的运行实例。容器是轻量、可移植、自包含的，与宿主机和其他容器隔离。
-   **Dockerfile**：一个文本文件，用来定义如何构建 Docker 镜像。
-   **Docker Hub / Registry**：存储和分发 Docker 镜像的服务。

## 开发环境容器化

### 编写 `Dockerfile`

让我们为一个简单的 Node.js Express 应用编写 `Dockerfile`。

**`app.js`**:
```javascript
const express = require('express');
const app = express();
const PORT = 3000;

app.get('/', (req, res) => {
  res.send('Hello, Docker!');
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
```

**`Dockerfile`**:
```dockerfile
# 1. 选择基础镜像
FROM node:18-alpine

# 2. 设置工作目录
WORKDIR /usr/src/app

# 3. 复制 package.json 和 package-lock.json
COPY package*.json ./

# 4. 安装依赖
RUN npm install

# 5. 复制应用源代码
COPY . .

# 6. 暴露端口
EXPOSE 3000

# 7. 定义容器启动命令
CMD [ "node", "app.js" ]
```

### 构建与运行

1.  **构建镜像**：
    ```bash
    docker build -t my-node-app:1.0 .
    ```
2.  **运行容器**：
    ```bash
    docker run -d -p 3000:3000 --name my-app-container my-node-app:1.0
    ```
    -   `-d`：后台运行
    -   `-p 3000:3000`：将宿主机的 3000 端口映射到容器的 3000 端口
    -   `--name`：为容器指定一个名称

现在，访问 `http://localhost:3000` 就可以看到 "Hello, Docker!"。

## 使用 Docker Compose 管理多容器应用

当应用变得复杂，比如需要一个数据库时，`docker-compose` 就派上用场了。

### 编写 `docker-compose.yml`

假设我们的 Node.js 应用需要连接一个 Redis 数据库。

```yaml
version: '3.8'

services:
  # 应用服务
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - REDIS_HOST=redis
    depends_on:
      - redis
    networks:
      - app-network

  # Redis 服务
  redis:
    image: "redis:alpine"
    networks:
      - app-network

networks:
  app-network:
```

### 启动应用

```bash
docker-compose up -d
```

`docker-compose` 会自动：
1.  创建一个名为 `app-network` 的网络。
2.  构建 `app` 服务的镜像。
3.  启动 `redis` 和 `app` 两个容器，并将它们连接到同一个网络中。

在 `app` 容器中，可以通过主机名 `redis` 访问到 Redis 服务。

## 生产环境部署

### 镜像优化

为了生产环境，我们需要对镜像进行优化，减小体积并增强安全性。

-   **多阶段构建 (Multi-stage builds)**：
    ```dockerfile
    # --- 构建阶段 ---
    FROM node:18 as builder
    WORKDIR /usr/src/app
    COPY package*.json ./
    RUN npm install
    COPY . .
    RUN npm run build

    # --- 生产阶段 ---
    FROM node:18-alpine
    WORKDIR /usr/src/app
    COPY package*.json ./
    RUN npm install --production
    COPY --from=builder /usr/src/app/dist ./dist
    EXPOSE 3000
    CMD [ "node", "dist/app.js" ]
    ```
    这样，最终的生产镜像只包含运行时的必要文件，体积大大减小。
-   **使用非 root 用户**：
    ```dockerfile
    # ...
    RUN addgroup -S appgroup && adduser -S appuser -G appgroup
    USER appuser
    # ...
    ```

### 推送镜像到 Registry

1.  **登录 Registry** (以 Docker Hub 为例):
    ```bash
    docker login
    ```
2.  **标记镜像**：
    ```bash
    docker tag my-node-app:1.0 your-dockerhub-username/my-node-app:1.0
    ```
3.  **推送镜像**：
    ```bash
    docker push your-dockerhub-username/my-node-app:1.0
    ```

### 在生产服务器上部署

在生产服务器上，你可以使用 Docker 直接运行容器，或者使用 Kubernetes、Docker Swarm 等容器编排工具进行更复杂的部署。

**使用 Docker Compose 部署**：
1.  将 `docker-compose.yml` 文件复制到服务器。
2.  在 `docker-compose.yml` 中，将 `build: .` 改为 `image: your-dockerhub-username/my-node-app:1.0`。
3.  运行 `docker-compose up -d`。

## 最佳实践总结

-   ✅ **保持镜像精简**：使用 `.dockerignore` 文件排除不必要的文件，采用多阶段构建。
-   ✅ **使用官方基础镜像**：官方镜像经过安全扫描和优化。
-   ✅ **明确版本标签**：避免使用 `latest` 标签，使用明确的版本号。
-   ✅ **一个容器一个进程**：保持容器的单一职责。
-   ✅ **数据持久化**：使用卷 (Volumes) 来持久化数据库等有状态服务的数据。
-   ✅ **管理敏感数据**：使用 Docker Secrets 或环境变量来管理密码、API 密钥等。

## 结论

Docker 提供了一套完整的工具链，极大地简化了从开发到生产的应用交付流程。通过掌握 `Dockerfile`、`docker-compose` 和生产环境的最佳实践，你可以构建出可移植、可扩展且易于维护的容器化应用。
