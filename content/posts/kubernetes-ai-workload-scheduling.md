---
title: "Kubernetes AI 工作负载调度：大规模模型服务架构实践"
date: 2025-01-22
description: "深入探讨 Kubernetes 上的 AI 工作负载调度策略，包括 GPU 资源管理、模型服务部署、批处理任务调度以及成本优化等核心主题。"
tags: ["Kubernetes","AI","GPU","调度","DevOps"]
category: "运维部署"
type: note
draft: false
cover: "/image/covers/kubernetes-ai-workload-scheduling.svg"
---
> 作者：River
> 
> 随着 AI 应用的大规模部署，如何在 Kubernetes 集群上高效调度和管理 AI 工作负载成为关键挑战。GPU 资源稀缺且昂贵，模型服务需要特殊的资源配置和调度策略，批处理任务和实时服务需要不同的处理方式。本文将深入探讨 Kubernetes 上的 AI 工作负载调度策略，包括 GPU 资源管理、模型服务部署、批处理任务调度以及成本优化等核心主题。

## 一、AI 工作负载的特性与挑战

### 1.1 AI 工作负载类型

Kubernetes 上运行的 AI 工作负载可以分为几种主要类型，每种类型有不同的资源需求和调度特点。

**模型推理服务**是最常见的 AI 工作负载类型。这类服务通常需要持续运行，响应实时请求，对延迟敏感。典型的资源配置包括 GPU 加速（通常是 NVIDIA GPU）、适量 CPU 和内存。推理服务的特点是请求量波动大，可能存在明显的流量高峰，需要具备自动扩缩容能力。

**批处理训练任务**是另一种重要类型。这类任务通常是离线运行，完成特定任务后退出。批处理任务的特点是需要大量计算资源（特别是 GPU），运行时间长短不一，对延迟不敏感但对吞吐量要求高。这类任务适合使用批量调度策略，可以利用非高峰时段运行。

**交互式开发环境**如 Jupyter Notebook 也属于 AI 工作负载范畴。这类工作负载需要持久化存储，交互性强，对响应时间敏感，但计算需求相对较低。

### 1.2 核心挑战

**GPU 资源稀缺**：高端 GPU（如 NVIDIA A100、H100）供应紧张，价格昂贵。如何在多租户环境中公平分配 GPU 资源是一个关键问题。

**异构资源需求**：不同的 AI 工作负载需要不同的 GPU 配置——有的需要大显存，有的需要多 GPU 互联，有的只需要 CPU。Kubernetes 的调度器需要能够理解这些异构性。

**弹性伸缩**：AI 工作负载的负载模式往往难以预测，传统的 HPA（水平 Pod 自动扩缩容）可能不够用，需要更智能的预测性扩缩容。

**成本优化**：GPU 成本占 AI 基础设施成本的主要部分，如何在保证服务质量的前提下最大化资源利用率是持续挑战。

### 1.3 Kubernetes 对 AI 的原生支持

Kubernetes 近年来在 AI 工作负载支持方面有了显著改进：

**GPU 调度**：通过 NVIDIA Device Plugin，Kubernetes 可以发现、监控和管理 GPU 资源。GPU 资源可以作为可调度资源进行分配。

**时间片共享**：NVIDIA MIG（Multi-Instance GPU）技术允许将单个物理 GPU 划分为多个逻辑实例，Kubernetes 可以将这些实例作为独立资源进行调度。

**拓扑感知调度**：Kubernetes 1.21 引入了拓扑感知的 Pod 调度，可以感知节点上的 GPU 互联拓扑，将需要通信的工作负载调度到最优位置。

## 二、GPU 资源管理

### 2.1 Device Plugin 配置

```yaml
# nvidia-device-plugin.yaml
# NVIDIA Device Plugin 配置
# 用于在 Kubernetes 中发现和管理 GPU 资源

apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: nvidia-device-plugin-daemonset
  namespace: kube-system
spec:
  selector:
    matchLabels:
      name: nvidia-device-plugin-ds
  template:
    metadata:
      labels:
        name: nvidia-device-plugin-ds
    spec:
      tolerations:
        - key: "nvidia.com/gpu"
          operator: "Exists"
          effect: "NoSchedule"
      hostNetwork: true
      hostPID: true
      containers:
        - image: nvcr.io/nvidia/k8s-device-plugin:v0.14.1
          name: nvidia-device-plugin
          args:
            - "--mig-strategy=all"
            - "--pass-device-specs"
            - "--fail-on-init-error=false"
          resources:
            limits:
              nvidia.com/gpu: 1
          volumeMounts:
            - name: device-plugin
              mountPath: /var/lib/kubelet/device-plugins
            - name: nvidia-install-dir
              mountPath: /usr/local/nvidia
            - name: cuda-toolkit
              mountPath: /usr/local/cuda
      volumes:
        - name: device-plugin
          hostPath:
            path: /var/lib/kubelet/device-plugins
        - name: nvidia-install-dir
          hostPath:
            path: /usr/local/nvidia
        - name: cuda-toolkit
          hostPath:
            path: /usr/local/cuda
---

# MIG 配置示例（将 A100 40GB 划分为多个实例）
apiVersion: v1
kind: ConfigMap
metadata:
  name: nvidia-mig-config
  namespace: kube-system
data:
  config.yaml: |
    version: v1
    sharing:
      timeSlicing:
        renameByDefault: false
        default: legacy
    devices:
      all:
        memory: 9126823936  # 9GB
        cpus: 6
        namePattern: *
---
```

### 2.2 GPU 资源配额

```yaml
# gpu-resource-quota.yaml
# 使用 ResourceQuota 和 LimitRange 管理 GPU 资源

apiVersion: v1
kind: ResourceQuota
metadata:
  name: gpu-quota
  namespace: ml-workloads
spec:
  hard:
    # 限制命名空间内最多使用 8 个 GPU
    nvidia.com/gpu: "8"
    # 限制 GPU 内存总量（假设每个 GPU 40GB）
    "nvidia.com/gpu.memory": "320Gi"
---
apiVersion: v1
kind: LimitRange
metadata:
  name: gpu-limit-range
  namespace: ml-workloads
spec:
  limits:
    - type: Container
      max:
        nvidia.com/gpu: 4  # 单个容器最多 4 个 GPU
      default:
        nvidia.com/gpu: 1
      defaultRequest:
        nvidia.com/gpu: 1
---
```

### 2.3 GPU 节点池

```yaml
# gpu-nodepool.yaml
# 使用 Cluster Autoscaler 和节点池管理 GPU 节点

apiVersion: cluster.k8s.io/v1beta1
kind: MachineDeployment
metadata:
  name: gpu-node-pool
  namespace: kube-system
spec:
  replicas: 2
  selector:
    matchLabels:
      node-type: gpu
  template:
    spec:
      providerSpec:
        value:
          apiVersion: aws.amazon.com/v1
          kind: AWSMachineProviderConfig
          instanceType: p4d.24xlarge  # 8x A100 80GB
          iamInstanceProfile:
            name: gpu-node-profile
          ami:
            id: ami-xxxxx  # 预装 NVIDIA 驱动和 CUDA 的 AMI
      labels:
        node-type: gpu
        nvidia.com/gpu.product: A100-SXM4-80GB
        nvidia.com/gpu.count: "8"
      taints:
        - key: "nvidia.com/gpu"
          value: "present"
          effect: NoSchedule
      resourceLabels:
        nvidia.com/gpu.product: A100-SXM4-80GB
---
```

## 三、模型服务部署

### 3.1 模型服务 Deployment

```yaml
# model-inference-deployment.yaml
# 模型推理服务的完整部署配置

apiVersion: v1
kind: Service
metadata:
  name: llm-inference-service
  namespace: ml-services
  labels:
    app: llm-inference
    version: v1
spec:
  type: ClusterIP
  ports:
    - port: 8080
      targetPort: http
      protocol: TCP
      name: http
    - port: 8081
      targetPort: metrics
      protocol: TCP
      name: metrics
  selector:
    app: llm-inference
    version: v1
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: llm-inference
  namespace: ml-services
  labels:
    app: llm-inference
    version: v1
spec:
  replicas: 3
  selector:
    matchLabels:
      app: llm-inference
      version: v1
  template:
    metadata:
      labels:
        app: llm-inference
        version: v1
      annotations:
        prometheus.io/scrape: "true"
        prometheus.io/port: "8081"
    spec:
      # 亲和性配置：将 Pod 分散到不同节点
      affinity:
        podAntiAffinity:
          preferredDuringSchedulingIgnoredDuringExecution:
            - weight: 100
              podAffinityTerm:
                labelSelector:
                  matchExpressions:
                    - key: app
                      operator: In
                      values:
                        - llm-inference
                topologyKey: kubernetes.io/hostname
        # 节点亲和性：调度到 GPU 节点
        nodeAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            nodeSelectorTerms:
              - matchExpressions:
                  - key: node-type
                    operator: In
                    values:
                      - gpu
      
      # GPU 资源配置
      resources:
        limits:
          nvidia.com/gpu: 1
          memory: "64Gi"
          cpu: "16"
          nvidia.com/gpu.memory: "80Gi"  # A100 80GB
        requests:
          nvidia.com/gpu: 1
          memory: "32Gi"
          cpu: "8"
      
      # 容器配置
      containers:
        - name: inference
          image: registry.example.com/llm-inference:v1.0.0
          imagePullPolicy: IfNotPresent
          ports:
            - containerPort: 8080
              name: http
            - containerPort: 8081
              name: metrics
          env:
            - name: MODEL_NAME
              value: "qwen-7b-chat"
            - name: MAX_BATCH_SIZE
              value: "4"
            - name: MAX_SEQUENCE_LENGTH
              value: "2048"
            - name: NVIDIA_VISIBLE_DEVICES
              valueFrom:
                resourceFieldRef:
                  resource: nvidia.com/gpu
          # 健康检查
          livenessProbe:
            httpGet:
              path: /health
              port: 8080
            initialDelaySeconds: 60
            periodSeconds: 30
            timeoutSeconds: 10
            failureThreshold: 3
          readinessProbe:
            httpGet:
              path: /ready
              port: 8080
            initialDelaySeconds: 30
            periodSeconds: 10
            timeoutSeconds: 5
            failureThreshold: 3
          # 资源请求
          resources:
            limits:
              nvidia.com/gpu: 1
              memory: "64Gi"
              cpu: "16"
            requests:
              nvidia.com/gpu: 1
              memory: "32Gi"
              cpu: "8"
      
      # 分布式训练需要的服务账户
      serviceAccountName: ml-inference-sa
      
      # 安全上下文
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        fsGroup: 1000
---
```

### 3.2 批处理任务配置

```yaml
# batch-training-job.yaml
# 批处理训练任务配置

apiVersion: batch/v1
kind: Job
metadata:
  name: llm-fine-tuning
  namespace: ml-jobs
  labels:
    app: llm-training
    workload-type: batch
spec:
  # 并行度配置
  parallelism: 2  # 同时运行 2 个 Pod
  completions: 2   # 需要成功完成 2 个 Pod
  backoffLimit: 2  # 失败后重试 2 次
  
  # 清理策略
  ttlSecondsAfterFinished: 86400  # 完成后 24 小时清理
  
  template:
    metadata:
      labels:
        app: llm-training
        workload-type: batch
    spec:
      # 重启策略
      restartPolicy: Never
      
      # 节点选择器
      nodeSelector:
        node-type: gpu
        nvidia.com/gpu.product: A100-SXM4-80GB
      
      # 资源配额
      resources:
        limits:
          nvidia.com/gpu: 4  # 每个 Pod 使用 4 个 GPU
          memory: "256Gi"
          cpu: "64"
        requests:
          nvidia.com/gpu: 4
          memory: "128Gi"
          cpu: "32"
      
      # 数据卷挂载
      volumes:
        - name: training-data
          persistentVolumeClaim:
            claimName: training-data-pvc
        - name: model-cache
          persistentVolumeClaim:
            claimName: model-cache-pvc
        - name: output-storage
          persistentVolumeClaim:
            claimName: output-storage-pvc
      
      containers:
        - name: trainer
          image: registry.example.com/llm-training:v2.0.0
          command:
            - python
            - -m
            - torch.distributed.launch
            - --nproc_per_node=4
            - /app/train.py
          env:
            - name: WORLD_SIZE
              valueFrom:
                fieldRef:
                  fieldPath: metadata.annotations['scheduling.kubernetes.io/replicaset-size']
            - name: RANK
              valueFrom:
                fieldRef:
                  fieldPath: metadata.annotations['batch.kubernetes.io/job-completion-index']
            - name: LOCAL_RANK
              value: "0"
            - name: MASTER_ADDR
              value: "llm-training-headless"
            - name: MASTER_PORT
              value: "29500"
          volumeMounts:
            - name: training-data
              mountPath: /data
            - name: model-cache
              mountPath: /model-cache
            - name: output-storage
              mountPath: /output
          # 计算资源
          resources:
            limits:
              nvidia.com/gpu: 4
              memory: "256Gi"
              cpu: "64"
            requests:
              nvidia.com/gpu: 4
              memory: "128Gi"
              cpu: "32"
          
          # 环境变量
          env:
            - name: CUDA_VISIBLE_DEVICES
              value: "0,1,2,3"
            - name: NCCL_DEBUG
              value: "INFO"
            - name: NCCL_SOCKET_IFNAME
              value: "eth0"
          
          # 工作目录
          workingDir: /output
---
```

### 3.3 分布式训练服务

```yaml
# distributed-training-headless.yaml
# 分布式训练头部服务（用于 NCCL 通信）

apiVersion: v1
kind: Service
metadata:
  name: llm-training-headless
  namespace: ml-jobs
  labels:
    app: llm-training
spec:
  clusterIP: None
  selector:
    app: llm-training
  ports:
    - port: 29500
      name: nccl
    - port: 29501
      name: metrics
---
```

## 四、调度策略配置

### 4.1 优先级调度

```yaml
# priority-class.yaml
# AI 工作负载优先级配置

apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: high-priority-ai-workload
value: 1000000
preemptionPolicy: PreemptLowerPriority
globalDefault: false
description: "高优先级 AI 工作负载，如实时推理服务"

---
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: medium-priority-ai-workload
value: 500000
preemptionPolicy: PreemptLowerPriority
globalDefault: true
description: "中等优先级 AI 工作负载，如交互式开发环境"

---
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: low-priority-ai-workload
value: 100000
preemptionPolicy: PreemptLowerPriority
globalDefault: false
description: "低优先级 AI 工作负载，如批处理训练任务"
---

# 在 Pod 中使用优先级
apiVersion: v1
kind: Pod
metadata:
  name: inference-pod
spec:
  priorityClassName: high-priority-ai-workload
  containers:
    - name: inference
      image: llm-inference:latest
---
```

### 4.2 调度策略配置

```yaml
# kube-scheduler-config.yaml
# 自定义调度器配置

apiVersion: kubescheduler.config.k8s.io/v1beta3
kind: KubeSchedulerConfiguration
leaderElection:
  leaderElect: true
  resourceName: custom-scheduler
  resourceNamespace: kube-system

# 调度插件配置
plugins:
  score:
    enabled:
      - name: NodeResourcesBalancedAllocation
      - name: ImageLocality
      - name: InterPodAffinity
      - name: NodeAffinity
      - name: TaintToleration
      - name: GPUAvailability  # 自定义插件
      - name: GPURealtime  # 自定义插件

# 调度插件扩展配置
pluginConfig:
  - name: NodeResourcesBalancedAllocation
    args:
      resources:
        - name: nvidia.com/gpu
          weight: 10
        - name: memory
          weight: 1
        - name: cpu
          weight: 1
  
  - name: GPUAvailability
    args:
      # GPU 资源权重配置
      gpuResourceWeight: 50
      # 考虑 GPU 利用率
      considerUtilization: true
      # 考虑 GPU 内存使用
      considerMemoryUsage: true
---

# 使用自定义调度器的 Pod
apiVersion: v1
kind: Pod
metadata:
  name: gpu-workload
spec:
  schedulerName: custom-scheduler
  containers:
    - name: gpu-container
      image: gpu-workload:latest
      resources:
        limits:
          nvidia.com/gpu: 1
```

### 4.3 资源预留与隔离

```yaml
# reserved-resources-configmap.yaml
# 为系统组件预留 GPU 资源

apiVersion: v1
kind: ConfigMap
metadata:
  name: gpu-reserved-resources
  namespace: kube-system
data: |
  # 每个 GPU 节点预留的资源
  reservedResources: |
    nvidia.com/gpu: 0  # 不预留 GPU 本身
    cpu: "4000m"
    memory: "8Gi"
    
  # GPU 内存预留（CUDA Context 需要）
  nvidiaDriverConfiguration:
    memoryReserved: "2GiB"
---

# 节点配置示例
apiVersion: v1
kind: Node
metadata:
  name: gpu-node-1
  labels:
    node-type: gpu
  annotations:
    nvidia.com/gpu.count: "8"
    nvidia.com/gpu.memory: "640GiB"  # 8
    nvidia.com/gpu.product: "A x 80GB100-SXM4-80GB"
```

## 五、自动扩缩容

### 5.1 HPA 配置

```yaml
# gpu-hpa.yaml
# 基于 GPU 利用率的 HPA 配置

apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: llm-inference-hpa
  namespace: ml-services
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: llm-inference
  minReplicas: 2
  maxReplicas: 20
  
  metrics:
    # GPU 利用率指标
    - type: Resource
      resource:
        name: nvidia.com/gpu
        target:
          type: Utilization
          averageUtilization: 70
    
    # CPU 利用率指标（辅助）
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 80
    
    # 自定义指标：请求队列长度
    - type: Pods
      pods:
        metric:
          name: inference_request_queue_length
        target:
          type: AverageValue
          averageValue: "100"
  
  # 扩缩容行为配置
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 60
      policies:
        - type: Percent
          value: 100
          periodSeconds: 60
        - type: Pods
          value: 4
          periodSeconds: 60
      selectPolicy: Max
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - type: Percent
          value: 10
          periodSeconds: 60
        - type: Pods
          value: 1
          periodSeconds: 120
      selectPolicy: Min
---
```

### 5.2 VPA 配置

```yaml
# gpu-vpa.yaml
# 垂直 Pod 自动扩缩容配置

apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: llm-inference-vpa
  namespace: ml-services
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: llm-inference
  updatePolicy:
    updateMode: "Auto"  # 自动更新 Pod 配置
    minReplicas: 2
    maxReplicas: 20
  
  resourcePolicy:
    containerPolicies:
      - containerName: inference
        minAllowed:
          nvidia.com/gpu: 1
          memory: "16Gi"
          cpu: "4"
        maxAllowed:
          nvidia.com/gpu: 2
          memory: "128Gi"
          cpu: "32"
        controlledResources:
          - nvidia.com/gpu
          - memory
          - cpu
---

# 推荐的资源建议
apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: llm-inference-vpa-recommender
  namespace: ml-services
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: llm-inference
  updatePolicy:
    updateMode: "Off"  # 只提供建议，不自动应用
  recommenders:
    - name: gpu-optimized
---

# VPA 推荐配置
apiVersion: autoscaling.k8s.io/v1beta1
kind: RecommendedValues
metadata:
  name: gpu-workload-recommendations
spec:
  resourcePolicy:
    containerPolicies:
      - containerName: inference
        requests:
          nvidia.com/gpu: "1"
          memory: "48Gi"
          cpu: "12"
```

### 5.3 预测性扩缩容

```python
# predictive-scaling.py
# 基于历史负载模式的预测性扩缩容

import pandas as pd
from sklearn.linear_model import LinearRegression
from datetime import datetime, timedelta
import numpy as np

class PredictiveScaler:
    """预测性扩缩容器"""
    
    def __init__(self, k8s_client, prometheus_client, config):
        self.k8s_client = k8s_client
        self.prometheus = prometheus_client
        self.config = config
        self.history_days = 7  # 使用过去 7 天的历史数据
    
    def predict_load(self, target_time: datetime) -> float:
        """
        预测指定时间的负载
        
        Returns:
            预测的请求量（QPS）
        """
        
        # 获取历史数据
        start_time = target_time - timedelta(days=self.history_days)
        query = f"""
        sum(rate(llm_inference_requests_total[5m]))
        by (hour)
        """
        
        historical_data = self.prometheus.query_range(
            query=query,
            start_time=start_time,
            end_time=target_time,
            step="1h"
        )
        
        # 构建特征矩阵
        features = self._extract_features(target_time)
        
        # 训练简单预测模型（实际应使用更复杂的模型）
        X = np.array([d["hour"] for d in historical_data])
        y = np.array([d["requests"] for d in historical_data])
        
        model = LinearRegression()
        model.fit(X.reshape(-1, 1), y)
        
        # 预测
        predicted_load = model.predict([[target_time.hour]])[0]
        
        return max(0, predicted_load)
    
    def _extract_features(self, dt: datetime) -> dict:
        """提取时间特征"""
        return {
            "hour": dt.hour,
            "day_of_week": dt.weekday(),
            "is_weekend": 1 if dt.weekday() >= 5 else 0,
            "month": dt.month
        }
    
    def execute_scaling(self):
        """
        执行预测性扩缩容
        
        流程：
        1. 预测未来 N 小时的负载
        2. 根据预测调整副本数
        3. 执行扩缩容操作
        """
        
        current_time = datetime.now()
        predictions = []
        
        for hours_ahead in [1, 2, 4, 8]:
            target_time = current_time + timedelta(hours=hours_ahead)
            predicted_qps = self.predict_load(target_time)
            predictions.append({
                "time": target_time,
                "predicted_qps": predicted_qps
            })
        
        # 计算需要的副本数
        max_predicted_qps = max(p["predicted_qps"] for p in predictions)
        required_replicas = self._calculate_replicas(max_predicted_qps)
        
        # 获取当前副本数
        current_replicas = self.k8s_client.get_deployment_replicas(
            namespace="ml-services",
            name="llm-inference"
        )
        
        # 执行扩缩容
        if required_replicas > current_replicas:
            self.k8s_client.scale_deployment(
                namespace="ml-services",
                name="llm-inference",
                replicas=required_replicas
            )
            print(f"Scaled up from {current_replicas} to {required_replicas}")
        elif required_replicas < current_replicas:
            self.k8s_client.scale_deployment(
                namespace="ml-services",
                name="llm-inference",
                replicas=required_replicas
            )
            print(f"Scaled down from {current_replicas} to {required_replicas}")
        
        return {
            "predictions": predictions,
            "current_replicas": current_replicas,
            "target_replicas": required_replicas
        }
    
    def _calculate_replicas(self, qps: float) -> int:
        """根据 QPS 计算需要的副本数"""
        # 假设单个实例可以处理 100 QPS
        base_capacity = 100
        min_replicas = self.config.get("min_replicas", 2)
        max_replicas = self.config.get("max_replicas", 20)
        
        required = max(min_replicas, min(max_replicas, int(qps / base_capacity) + 2))
        return required
```

## 六、成本优化

### 6.1 成本监控配置

```yaml
# gpu-cost-monitor.yaml
# GPU 成本监控配置

apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: gpu-metrics-monitor
  namespace: monitoring
  labels:
    release: prometheus
spec:
  selector:
    matchLabels:
      app: nvidia-exporter
  namespaceSelector:
    matchNames:
      - kube-system
  endpoints:
    - port: metrics
      interval: 15s
      path: /metrics

---
# GPU 利用率告警规则
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: gpu-utilization-alerts
  namespace: monitoring
spec:
  groups:
    - name: gpu-alerts
      rules:
        - alert: GPUUnderutilized
          expr: |
            avg(nvidia_gpu_utilization{job="nvidia-dcgm-exporter"}) by (instance) < 20
          for: 1h
          labels:
            severity: warning
            team: ml-platform
          annotations:
            summary: "GPU 利用率过低"
            description: "实例 {{ $labels.instance }} GPU 利用率低于 20%，可能存在资源浪费"
        
        - alert: GPUOverutilized
          expr: |
            avg(nvidia_gpu_utilization{job="nvidia-dcgm-exporter"}) by (instance) > 95
          for: 10m
          labels:
            severity: warning
            team: ml-platform
          annotations:
            summary: "GPU 过载"
            description: "实例 {{ $labels.instance }} GPU 利用率超过 95%，可能需要扩容"
        
        - alert: GPUP99LatencyHigh
          expr: |
            histogram_quantile(0.99, sum(rate(inference_latency_seconds_bucket[5m])) by (le, pod)) > 2
          for: 5m
          labels:
            severity: warning
          annotations:
            summary: "推理延迟过高"
            description: "Pod {{ $labels.pod }} P99 延迟超过 2 秒"
```

### 6.2 Spot 实例配置

```yaml
# spot-deployment.yaml
# 使用 Spot 实例降低成本

apiVersion: apps/v1
kind: Deployment
metadata:
  name: llm-inference-spot
  namespace: ml-services
spec:
  replicas: 3
  selector:
    matchLabels:
      app: llm-inference
      deployment-type: spot
  template:
    metadata:
      labels:
        app: llm-inference
        deployment-type: spot
    spec:
      # 容忍 Spot 中断
      tolerations:
        - key: "kubernetes.azure.com/scalesetpriority"
          operator: "Equal"
          value: "spot"
          effect: "NoSchedule"
      
      # 亲和性：主实例和 Spot 实例分离
      affinity:
        podAntiAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            - labelSelector:
                matchLabels:
                  deployment-type: ondemand
              topologyKey: kubernetes.io/hostname
      
      nodeSelector:
        kubernetes.azure.com/scalesetpriority: spot
      
      containers:
        - name: inference
          image: llm-inference:v1
          resources:
            limits:
              nvidia.com/gpu: 1
              memory: "32Gi"
            requests:
              nvidia.com/gpu: 1
              memory: "16Gi"
---

# 多区域部署策略
apiVersion: v1
kind: ConfigMap
metadata:
  name: multi-region-config
  namespace: ml-services
data: |
  regions:
    - name: primary
      region: cn-east-1
      weight: 80
      ondemand: true
    - name: secondary
      region: cn-east-2
      weight: 20
      spot: true
---
```

### 6.3 成本优化策略

```python
# cost-optimizer.py
# GPU 成本优化器

class GPUCostOptimizer:
    """GPU 成本优化器"""
    
    def __init__(self, k8s_client, cloud_provider, config):
        self.k8s_client = k8s_client
        self.cloud = cloud_provider
        self.config = config
    
    def analyze_cost_efficiency(self) -> dict:
        """
        分析当前部署的成本效率
        
        Returns:
            成本效率报告
        """
        
        deployments = self.k8s_client.list_deployments(
            namespace="ml-services",
            label_selector="app=llm-inference"
        )
        
        report = {
            "total_cost_per_hour": 0,
            "gpu_utilization_avg": 0,
            "recommendations": []
        }
        
        total_cost = 0
        total_utilization = 0
        deployment_count = 0
        
        for deploy in deployments:
            replicas = deploy.spec.replicas
            gpu_cost = self._get_gpu_cost(deploy.node_selector)
            
            deployment_cost = replicas * gpu_cost
            utilization = self._get_avg_utilization(deploy.name)
            
            total_cost += deployment_cost
            total_utilization += utilization
            deployment_count += 1
            
            # 分析单个部署
            if utilization < 30:
                report["recommendations"].append(
                    f"Deployment {deploy.name} GPU 利用率仅为 {utilization}%，"
                    "建议减少副本数或使用更小的实例"
                )
            elif utilization > 90:
                report["recommendations"].append(
                    f"Deployment {deploy.name} GPU 利用率高达 {utilization}%，"
                    "建议增加副本数以分散负载"
                )
        
        if deployment_count > 0:
            report["total_cost_per_hour"] = total_cost
            report["gpu_utilization_avg"] = total_utilization / deployment_count
        
        return report
    
    def _get_gpu_cost(self, node_selector: dict) -> float:
        """获取 GPU 实例成本"""
        # 假设使用 A100 80GB
        base_cost = {
            "ondemand": 4.0,      # $4/小时
            "spot": 1.2           # $1.2/小时
        }
        
        node_type = node_selector.get("node-type", "ondemand")
        return base_cost.get(node_type, base_cost["ondemand"])
    
    def _get_avg_utilization(self, deployment_name: str) -> float:
        """获取部署的平均 GPU 利用率"""
        # 从监控系统获取数据
        return 65.0  # 示例返回值
    
    def suggest_right_sizing(self) -> list:
        """
        建议资源优化方案
        
        Returns:
            优化建议列表
        """
        
        suggestions = []
        
        # 分析 Pod 资源使用
        pods = self.k8s_client.list_pods(
            namespace="ml-services",
            label_selector="app=llm-inference"
        )
        
        for pod in pods:
            # 获取实际资源使用
            usage = self.k8s_client.get_pod_metrics(pod.name)
            
            if usage.gpu_memory_used < 0.5 * usage.gpu_memory_limit:
                suggestions.append({
                    "pod": pod.name,
                    "current_memory": usage.gpu_memory_limit,
                    "suggested_memory": int(usage.gpu_memory_used * 1.5),
                    "type": "memory"
                })
        
        return suggestions
    
    def calculate_spot_savings(self) -> dict:
        """
        计算使用 Spot 实例的潜在节省
        
        Returns:
            节省分析报告
        """
        
        ondemand_cost = self._get_current_ondemand_cost()
        spot_cost = self._estimate_spot_cost()
        
        return {
            "ondemand_monthly": ondemand_cost * 24 * 30,
            "spot_monthly": spot_cost * 24 * 30,
            "monthly_savings": (ondemand_cost - spot_cost) * 24 * 30,
            "savings_percentage": ((ondemand_cost - spot_cost) / ondemand_cost) * 100
        }
    
    def _get_current_ondemand_cost(self) -> float:
        """获取当前按需实例成本"""
        return 12.0  # 3 个 A100 实例，每小时 $4
    
    def _estimate_spot_cost(self) -> float:
        """估算 Spot 实例成本"""
        return 4.5  # 约 70% 节省
```

## 七、最佳实践总结

### 7.1 部署最佳实践

**分层部署策略**：将 AI 工作负载分为不同优先级层，使用不同类型的节点池和资源配置。关键推理服务使用按需实例，批处理任务使用 Spot 实例。

**资源预留与限制**：为每个工作负载设置明确的资源请求和限制，使用 LimitRange 和 ResourceQuota 确保资源公平分配。

**健康检查**：为所有 AI 工作负载配置完善的 liveness 和 readiness 探针，确保异常 Pod 能够被及时重启。

### 7.2 调度最佳实践

**节点亲和性**：使用节点亲和性将 GPU 工作负载调度到专用节点，避免与非 GPU 工作负载争抢资源。

**Pod 亲和性/反亲和性**：使用反亲和性将同一服务的 Pod 分散到不同节点，提高可用性；使用亲和性将需要通信的服务部署到一起。

**优先级配置**：为不同类型的工作负载配置优先级，确保关键服务在资源紧张时优先获得资源。

### 7.3 成本最佳实践

**监控与分析**：建立完善的 GPU 利用率监控系统，定期分析成本分布，识别优化机会。

**弹性伸缩**：配置 HPA 和 VPA 实现自动弹性伸缩，根据负载动态调整资源。

**Spot/预处理混合**：对于容忍中断的工作负载，使用 Spot 实例降低成本；对于关键服务，使用按需实例确保可用性。

## 八、总结与展望

### 8.1 核心要点

Kubernetes 为 AI 工作负载提供了灵活的调度和管理能力。成功的 AI 工作负载部署需要：

**合理的资源规划**：理解不同 AI 工作负载的资源需求，合理配置 GPU、CPU 和内存资源。

**智能的调度策略**：利用亲和性、优先级、拓扑感知等高级调度特性，优化工作负载的放置。

**完善的监控体系**：建立 GPU 利用率、成本、性能的全面监控，支持数据驱动的优化决策。

**持续的优化迭代**：定期分析部署数据，识别优化机会，不断调整资源配置和调度策略。

### 8.2 发展趋势

**更深度的 GPU 虚拟化**：MIG、SRIOV 等技术将使得 GPU 共享更加精细，提高资源利用率。

**更智能的调度**：机器学习驱动的预测性调度将成为可能，提前预测负载变化并调整资源。

**更丰富的硬件支持**：除 NVIDIA GPU 外，TPU、昇腾等 AI 加速器的 Kubernetes 支持将不断完善。

**云原生 AI 生态完善**：更多 AI 框架和工具将原生支持云原生部署方式，降低部署复杂度。

## 参考资源

- Kubernetes GPU 调度：https://kubernetes.io/docs/tasks/manage-gpus/scheduling-gpus/
- NVIDIA Device Plugin：https://github.com/NVIDIA/k8s-device-plugin
- Kubernetes Autoscaling：https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/
- MIG User Guide：https://docs.nvidia.com/datacenter/tesla/mig-user-guide/
