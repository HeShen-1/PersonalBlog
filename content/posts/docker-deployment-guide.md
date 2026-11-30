---
title: "Docker 容器化部署完全指南：从开发到生产"
date: 2025-07-02
description: "容器化已成为现代应用部署的标准实践，本文详细介绍如何使用 Docker 构建、部署和管理应用容器，从开发环境到生产环境的完整流程。"
tags: ["Docker","容器化","DevOps","部署"]
category: "运维部署"
type: note
draft: false
cover: "/image/covers/docker-deployment-guide.svg"
featured: true
---
## 引言

Docker 已经成为现代软件开发的基石，它通过容器化技术解决了“在我机器上可以运行”的经典难题。本指南将带你走过使用 Docker 进行应用容器化的完整流程，从本地开发环境的搭建，到最终将应用部署到生产环境。

## Docker 核心概念

在开始之前，我们先快速回顾一下 Docker 的几个核心概念：

-   **镜像 (Image)**：一个只读的模板，包含了运行应用所需的所有内容：代码、运行时、库、环境变量和配置文件。
-   **容器 (Container)**：镜像的运行实例。容器是轻量、可移植、自包含的，与宿主机和其他容器隔离。
-   **Dockerfile**：一个文本文件，用来定义如何构建 Docker 镜像。
-   **Docker Hub / Registry**：存储和分发 Docker 镜像的服务。

## 开发环境容器化

### 编写 `Dockerfile` (2025最佳实践)

```dockerfile
# syntax=docker/dockerfile:1

# 1. 使用最小化基础镜像
FROM alpine:3.19 AS base

# 2. 构建阶段
FROM node:22-alpine AS build
WORKDIR /app

# 利用 BuildKit 的依赖感知构建
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

# 3. 生产阶段 - 最小化
FROM node:22-alpine
WORKDIR /app

# 从构建阶段复制
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules

# 4. 非 root 用户运行
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 -G nodejs
USER nodejs

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

### 构建与运行

1.  **构建镜像**：
    ```bash
    # 启用 BuildKit 构建
    DOCKER_BUILDKIT=1 docker build -t my-node-app:1.0 .
    
    # 或者使用新语法
    docker build --platform linux/amd64,linux/arm64 -t my-node-app:1.0 .
    ```
2.  **运行容器**：
    ```bash
    docker run -d -p 3000:3000 --name my-app-container my-node-app:1.0
    ```
    -   `-d`：后台运行
    -   `-p 3000:3000`：将宿主机的 3000 端口映射到容器的 3000 端口
    -   `--name`：为容器指定一个名称

现在，访问 `http://localhost:3000` 就可以看到 "Hello, Docker!"。

### Docker Engine v29 新特性

```bash
# 加载多平台镜像
docker image load --platform linux/amd64,linux/arm64 -i multi-arch-image.tar

# 查看容器健康状态
docker ps --format "{{.ID}}\t{{.Names}}\t{{.Status}}"
```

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

### 镜像优化 (2025版)

生产环境镜像优化策略：

```dockerfile
# 1. 多阶段构建
FROM node:22-alpine AS builder
WORKDIR /app
COPY . .
RUN npm run build

# 2. 使用最小化运行时
FROM node:22-alpine-slim
WORKDIR /app

# 3. 只复制必要文件
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules

# 4. 非 root 用户
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

EXPOSE 3000
CMD ["node", "dist/app.js"]
```

### cgroup v2 迁移 (2025重要)

> ⚠️ cgroup v1 将在 2029年5月前废弃，请尽快迁移到 cgroup v2

```bash
# 检查当前 cgroup 版本
cat /proc/cgroupinfo

# 启用 cgroup v2 (需要内核支持)
# 在 systemd 启动参数中添加: systemd.unified_cgroup_hierarchy=1
```

### nftables 后端 (实验性)

```json
// daemon.json
{
  "firewall-backend": "nftables"
}
```

### 安全最佳实践 (2025)

```json
{
  "icc": false,
  "no-new-privileges": true,
  "seccomp-profile": "/etc/docker/seccomp-profile.json",
  "userns-remap": "default",
  "live-restore": true
}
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

## 最佳实践总结 (2025版)

-   ✅ **使用 Docker Engine v29**：启用 containerd 镜像存储
-   ✅ **迁移到 cgroup v2**：2029年前完成迁移
-   ✅ **保持镜像精简**：使用 `.dockerignore` 文件排除不必要的文件，采用多阶段构建。
-   ✅ **使用官方基础镜像**：官方镜像经过安全扫描和优化。
-   ✅ **明确版本标签**：避免使用 `latest` 标签，使用明确的版本号。
-   ✅ **一个容器一个进程**：保持容器的单一职责。
-   ✅ **数据持久化**：使用卷 (Volumes) 来持久化数据库等有状态服务的数据。
-   ✅ **管理敏感数据**：使用 Docker Secrets 或环境变量来管理密码、API 密钥等。
-   ✅ **启用安全配置**：userns-remap、seccomp、AppArmor
-   ✅ **使用 BuildKit**：启用依赖感知构建和更好的缓存

## Docker 替代方案：Podman

对于需要 daemonless 架构的场景，可以考虑 Podman：

```bash
# Podman 命令与 Docker 兼容
podman build -t myapp:1.0 .
podman run -d -p 3000:3000 myapp:1.0

# Podman 优势
# - 无需 daemon，更安全
# - 原生支持 rootless
# - 与 Kubernetes 兼容
```

## 结论

Docker 提供了一套完整的工具链，极大地简化了从开发到生产的应用交付流程。Docker Engine v29 的发布带来了重要更新，建议：

1. **升级到 v29**：享受 containerd 镜像存储等新特性
2. **规划 cgroup v2 迁移**：确保未来兼容性
3. **加强安全配置**：启用 rootless 模式和使用安全策略
4. **采用 BuildKit**：提升构建效率

通过掌握 `Dockerfile`、`docker-compose` 和生产环境的最佳实践，你可以构建出可移植、可扩展且易于维护的容器化应用。

## 参考资源

- [Docker Engine v29 Release Notes](https://docs.docker.com/engine/release-notes/29/)
- [BuildKit Documentation](https://docs.docker.com/build/buildkit/)
- [Docker Security](https://docs.docker.com/engine/security/)
- [Compose Specification](https://docs.docker.com/compose/compose-file/compose-file-spec/)
- [Podman Documentation](https://docs.podman.io/)
