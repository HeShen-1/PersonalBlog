---
title: "Docker + K8s AI模型服务部署实战：从打包到生产"
date: 2026-06-22
description: "从多阶段Docker构建、模型权重外置、liveness vs readiness探针分离，到GPU MIG分区、vLLM PagedAttention、AWQ量化与成本优化的完整AI模型生产部署指南。"
tags: ["Docker","Kubernetes","AI","模型部署","GPU"]
category: "运维部署"
type: note
draft: false
cover: "/image/covers/docker-k8s-ai-model-serving.svg"
featured: true
---
## 核心原则：打包与编排分离

Docker和Kubernetes解决**两个截然不同的问题**：

| 层级 | 工具 | 职责 |
|------|------|------|
| **打包** | Docker | 冻结运行时、依赖和模型，生成不可变单元 |
| **编排** | K8s | 副本、健康检查、滚动更新、资源限制、自动扩缩 |

> "Docker是运输单元；Kubernetes是运行这些单元的系统。"

## Docker镜像优化

### 多阶段构建（不可妥协）

一个朴素的 `FROM python:3.12` + `pip install` 产生1.5GB+镜像。多阶段构建大幅缩减：

```dockerfile
# ---- 构建阶段 ----
FROM python:3.12-slim AS builder
RUN python -m venv /opt/venv
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ---- 运行阶段 ----
FROM python:3.12-slim
RUN useradd --create-home --uid 1000 appuser
COPY --from=builder /opt/venv /opt/venv
COPY app/ ./app/
USER appuser  # 永远不要以root运行
```

### 模型权重外置（关键反模式警告）

**把权重打进Docker镜像是生产环境最致命的错误之一**：

| 方式 | 镜像大小 | 冷启动 | 适用 |
|------|----------|--------|------|
| 权重打进镜像 | 10GB+ | 快但构建极慢 | ❌ 不推荐 |
| 运行时下载(HuggingFace/S3) | <500MB | 下载一次 | ✅ 推荐 |
| 持久磁盘挂载 | <500MB | 重启秒起 | ✅ 最佳 |

### Docker安全基线

```
USER 非root (uid 1000+)
--cap-drop=ALL
seccompProfile: RuntimeDefault
固定base image标签（绝不 :latest）
每周Trivy镜像扫描
```

## 推理API设计模式

### 健康检查分离（最常犯的错误）

**把活跃探针和就绪探针混用是生产中最常见的故障源**。

| 探针 | 端点 | 目的 | 失败时 |
|------|------|------|--------|
| **livenessProbe** | `/healthz` | 进程是否存活？（低成本） | Pod被重启 |
| **readinessProbe** | `/ready` | 模型是否加载完毕并能服务？ | Pod从Service摘除 |

```python
@app.get("/healthz")
def healthz():
    return {"status": "ok"}  # 进程级别，不检查模型

@app.get("/ready")
def ready(response: Response):
    if "model" not in ml:
        response.status_code = 503
        return {"status": "loading", "progress": ml.get("progress", 0)}
    return {"status": "ready"}
```

**关键**：`initialDelaySeconds` 要足够慷慨——模型加载需要30-120秒。使用 `startupProbe` 防止在加载期间被反复重启。

### 模型加载：一次，不是每次请求

```python
@asynccontextmanager
async def lifespan(app: FastAPI):
    # 应用启动时加载一次
    ml["model"] = AutoModelForCausalLM.from_pretrained("model-id")
    ml["tokenizer"] = AutoTokenizer.from_pretrained("model-id")
    yield
    ml.clear()  # 清理
```

## K8s部署最佳实践

### 资源配置（强制要求）

不设资源限制的Pod在负载下100%会OOMKilled：

```yaml
resources:
  requests:
    cpu: "250m"
    memory: "512Mi"
  limits:
    cpu: "1"
    memory: "1Gi"
    nvidia.com/gpu: 1
```

### GPU专项优化

- **NVIDIA MIG**：一张GPU切成多个逻辑单元给小型模型
- **TensorRT/ONNX量化**：FP32→INT8，延迟降3-5×，精度损失<1%
- **NVIDIA Dynamo**：分离prefill和decode，各自优化硬件
- **PagedAttention (vLLM)**：虚拟内存风格的KV-cache管理，并发请求3-5×

### 智能自动扩缩

```yaml
# HPA on CPU
metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        averageUtilization: 70

# KEDA on 队列深度（更适合LLM负载）
```

对于LLM负载，**每个副本的队列深度**从Prometheus采集——比裸CPU更能反映真实压力。

## 服务框架选择

| 框架 | 最佳场景 | 核心优势 |
|------|----------|----------|
| **vLLM** | LLM推理 | PagedAttention, chunked prefill, Apache 2.0 |
| **KServe** | 多模型平台 | Scale-to-zero, 金丝雀发布, OpenAI兼容API |
| **Seldon Core** | 受监管行业 | 负载日志, 漂移检测, 可解释性(Alibi) |
| **Triton Server** | 混合负载 | 多框架, 动态批处理, 模型集成 |
| **BentoML** | 开发效率 | Python原生, 多框架, 内置API服务 |

**决策法则**：一个LLM → vLLM；多模型多团队 → KServe；受监管行业 → Seldon。

## 成本优化策略

| 策略 | 效果 |
|------|------|
| **模型量化** (AWQ/GPTQ/FP8) | 同硬件 2-4× 吞吐 |
| **Redis响应缓存** | 40%请求去重 |
| **vLLM continuous batching** | 合并请求减少GPU空闲 |
| **Serverless GPU** (突发负载) | 仅推理时付费 |
| **合适大小的GPU** | VRAM匹配模型——GPU过大就是浪费钱 |

## 生产检查清单

- [x] 多阶段Docker构建 + 非root用户
- [x] 模型权重外置（不在镜像中）
- [x] 分离的 `/healthz` 和 `/ready` + 充裕的 `start_period`
- [x] 每个容器都设了资源requests和limits
- [x] `imagePullPolicy: IfNotPresent` + 固定标签
- [x] 模型缓存挂载持久卷
- [x] HPA启用 + 合理的min/max副本数
- [x] GPU监控 (DCGM + Prometheus)
- [x] 量化已应用
- [x] 负载测试在生产流量前完成
