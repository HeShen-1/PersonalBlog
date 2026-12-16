---
title: "AI 应用开发：框架全景、真实架构与 Agent 设计"
date: 2026-11-13
description: "从跨语言 AI 框架全景、多语言服务拓扑、国内外大厂真实架构模式，到 Harness 与上下文工程五条原则，最后落地一个零依赖纯 Go mini-agent 实践。"
tags: ["Agent", "架构设计", "Go", "Harness", "AI工程"]
category: "人工智能"
type: post
draft: false
cover: "/image/covers/ai-agent-frameworks-architecture-and-design.svg"
featured: true
---

> 四段递进的系统梳理：① 各语言 AI 框架全景 → ② 同一产品三语言并用的服务拓扑 → ③ 国内外大厂真实架构与框架用法 → ④ Agent 设计方法论，最后落成一个可运行的纯 Go mini-agent 实践。

## 一、跨语言框架全景

选型逻辑：**语言跟着团队/系统走，框架跟着语言生态走**。

| 语言 | 代表框架 | 强项 | 主要短板 |
|---|---|---|---|
| Python | LangChain/LangGraph, LlamaIndex, OpenAI Agents SDK, Google ADK, CrewAI | 生态最全、范式首发地、资料最多 | 部署/并发弱，生产服务端常需别的语言包壳 |
| Go | Eino, Genkit Go, Google ADK Go, tRPC-Agent-Go | 并发+部署是本行，静态二进制，大厂背书 | 生态较新，前沿范式滞后于 Python |
| TS/JS | Vercel AI SDK, LangChain.js/LangGraph.js, Mastra | 流式 UI、全栈同语言、生成式 UI | 重编排弱于 Python，Node 服务端上限 |
| Java | Spring AI, LangChain4j | 企业集成无敌，存量系统即插即用 | 新范式总是 Python 先行 |
| C# | Semantic Kernel, Microsoft.Extensions.AI, MS Agent Framework | Azure/微软官方一手支持 | 社区规模小 |
| Rust | Rig, Kalosm | 性能天花板 | 生态极小 |

### Python（参照系，必须懂）
- **LangChain + LangGraph**：组件库 + 状态图编排，生产 agent 事实标准之一；2025-10 的 1.0 后 API 才稳定，此前以版本变动剧烈闻名。
- **LlamaIndex**：RAG 起家，数据接入/索引最强；编排弱于 LangGraph。
- **OpenAI Agents SDK**：极简（agent + handoff + guardrail），深绑 OpenAI 生态。
- **Google ADK**：多 agent workflow 原语，体验重心在 Vertex/GCP。
- 其他生态位：DSPy（prompt 编译）、PydanticAI（类型安全）、Haystack（生产 RAG）。

### Go（2026 框架层已补齐）
- **Eino**（字节 CloudWeGo，13k+ star，最活跃）：Chain/Graph/Workflow 编排、流自动拼接、ADK 风格 agent + DeepAgent；缺点：0.x API churn、样板多、文档中文优先。国内 Go 技术栈选型趋势最明显。
- **Genkit Go**（Google，1.0 于 2025-09）：flows + 本地 Dev UI（自带 trace 可视化，开发期可替代 Langfuse）；agents 包仍 experimental。
- **Google ADK Go**：纯 agent 框架，A2A/MCP 齐全，引力朝 GCP。
- **tRPC-Agent-Go**（腾讯）：ADK 形状 + LangGraph 式 GraphAgent（状态图/checkpoint/time travel，Go 独一份）。
- **LangChainGo**：社区维护，2026 年已近乎停止维护，新项目不选。

### 跨语言趋势
1. **协议标准化抹平语言差异**：MCP（工具）、A2A（agent 通信）跨语言，框架护城河收窄。
2. **框架在变薄**：厂商原生 SDK + 少量编排，替代大而全封装；agent 核心循环百来行可手写。
3. **生产分工**：原型 Python、生产服务 Go/Java、交互层 TS。

## 二、同一产品三语言并用

核心：**不是混写，是按服务边界切进程，用 HTTP/gRPC/消息队列拼起来**。

```text
用户浏览器
   │ SSE / WebSocket(流式)
┌──▼─────────────┐
│ 前端 + BFF (TS) │  聊天 UI、生成式 UI、流式渲染
└──┬─────────────┘
   │ HTTP / gRPC
┌──▼──────────────────┐      ┌───────────────────┐
│ 业务/Agent 服务 (Go) │◄────►│ AI 算法服务 (Python) │
│ 会话状态、鉴权、计费   │ HTTP │ RAG、rerank、       │
│ agent loop、工具执行  │      │ embedding、eval     │
└──┬──────────────────┘      └─────────┬─────────┘
   │  Redis(会话) / PG+pgvector(向量) / Kafka(异步)  │
```

三个粘合点：
1. **契约先行**：protobuf/OpenAPI 定义接口，生成各语言 client。
2. **流式透传**：token stream 一路 SSE 传到前端，任何一层都不许攒完整响应。
3. **OpenTelemetry 全链路**：同一 trace ID 贯穿三语言。

纪律：**HTTP 只走秒级同步路径，长任务（解析、批量 embedding）一律走队列异步**。

代价：三套 CI、三类人、契约维护。小团队/早期一种语言 + 托管服务跑通更快；大厂按团队边界拆服务后才成立。

## 三、真实大厂怎么设计、怎么用框架

修正典型拓扑的两点：
1. **最底下还藏一层推理层**（自建 GPU：vLLM/SGLang/TensorRT-LLM，或外部 API）；编排层反而是全系统“最薄”的一格。
2. **框架不是拿来直接用**：要么包在自研平台里，要么干脆自研。

```text
前端/BFF (TS)
   ↓
编排/Agent 层 (Go·Java·Python)   ← 开源框架只活在这一格
   ↓
LLM 网关(自建:密钥、路由、fallback、限流、计费)
   ↓
推理层(vLLM / SGLang / 自建 GPU)或外部 API
──────────────────────
横切平台:eval 评测、全链路 trace、A/B、安全护栏 ← 工程重心在这
```

### 国外：两类玩家

模型厂自家应用——**全部自研，不用开源框架**：

| 公司 | 应用层设计 |
|---|---|
| OpenAI | ChatGPT 是“模型系统”：GPT-5-Main（快）+ GPT-5-Thinking（深推理）+ 实时路由器分派 |
| Anthropic | Claude.ai 自研 Python；单模型自适应思考深度；compaction 压缩长会话对抗 context rot |
| Google | 全自研；对外开源 ADK 给别人用 |

企业与新贵——**用框架，但裹一层自研平台**：

| 公司 | 做法 |
|---|---|
| Klarna | 客服 AI（LangGraph + LangSmith），8500 万用户，解决时长 -80% |
| Uber | LangGraph 代码迁移/单测生成 agent 网络，省 2 万+ 工时 |
| LinkedIn | AI recruiter，LangGraph 层级式多 agent |
| Stripe | 全公司 agent "Kai"，LangGraph + Deep Agents |
| Workday | 典型姿势：LangGraph 只当编排原语，外面包自研 LLM 网关 + RAG 检索服务 |
| Perplexity / Cursor | 自建搜索/推理（NVIDIA 合作；Cursor 自训模型自建部署）；难点全在模型外围 plumbing |

### 国内：自研框架 → 开源，生产与开源同构

| 公司 | 框架 | 生产验证 |
|---|---|---|
| 字节 | **Eino**（Go） | 内部首选框架，豆包/抖音/扣子数百服务接入；Coze Studio 已开源（Go + Hertz + Eino） |
| 腾讯 | **tRPC-Agent-Go** | 元宝、腾讯视频、IMA、QQ 音乐 |
| 阿里 | Java：Spring AI Alibaba（内核升级 AgentScope-Java）；Python：AgentScope；托管：百炼 | Java 企业 + Python 算法两条线 |

### 框架使用的三个模式

1. **薄自研**（模型厂、AI 原生）：官方 SDK + 手写循环 + 自建 eval/观测。理由：可控、不受框架 API churn 影响。
2. **框架 + 内部平台包裹**（国外传统大厂主流）：LangGraph 画图，外面自建网关、检索服务、观测。
3. **自研开源化**（国内特色）：内部生产框架开源，绑定自家云。选 Eino / tRPC-Agent-Go = 选字节/腾讯生产路径 + 绑生态。

> **核心结论**：框架只解决编排层的表达力，是系统里最容易换的一格；真正的工程量在 LLM 网关、eval 平台和全链路观测，这些必须自建。选框架的标准是能否嵌进平台，而不是它自己功能多不多。

## 四、Agent 设计：怎么做好一个 Agent

框架只是壳。agent 的好坏取决于两件事：**任务分类 + 上下文工程**。2026 年这套东西有了正式名字：**harness**（模型周围的一切：系统提示、工具、循环、上下文管理、权限）。

### 1. 先分类：90% 的 “agent” 应该是 workflow

| 形态 | 适用 | 特征 |
|---|---|---|
| **Workflow**（链/路由/并行/编排者-工人/评估-优化） | 步骤可预知：RAG 问答、客服分诊、文档抽取 | 成本延迟可控、可测试、可审计 → 生产首选 |
| **Agent**（模型自己决定下一步） | 开放任务：编码、深度研究、排查 | 模型 + 工具，循环里自己跑 |

判断标准：**任务路径能画成流程图就画死成 workflow；不能才交给 agent**。失败常见原因：拿自主 agent 干 workflow 的活。

### 2. 五条工程原则

1. **核心循环极简，工程量全在 harness**：agent = 模型 + 工具 + 循环（百来行）；工具、上下文、权限、观测才是工作。OpenAI 2026 发《Harness Engineering》，Codex 开放为 open agent harness。
2. **上下文工程是第一工程**（Manus 总结）：KV-cache 命中率是生产 agent 最重要的单一指标；上下文只追加不修改；**文件系统当外部记忆**；待办写进上下文反复“背诵”防跑偏；错误留在上下文让模型自学。
3. **工具设计（ACI）决定上限**：工具少而清晰、描述写给模型看、报错信息引导模型自我修正。Anthropic：花在工具接口上的时间比提示工程划算。
4. **多 agent 有纪律**：Cognition《Don't Build Multi-Agents》——子 agent 上下文不共享、动作隐含决策冲突是反模式。2026 共识：单线程优先；多 agent 只用于只读并行研究/可验证子任务且必须隔离（Anthropic：orchestrator-worker，广度研究 +90%，token 15 倍）。
5. **Eval 驱动**：Klarna / Uber / Stripe 共同点是都有 eval 平台；没有评测集，“调 agent”就是调玄学。

### 3. 各大厂商的关键设计

| 公司 | 关键设计 |
|---|---|
| Anthropic | Claude Code 刻意极简 harness；长任务靠 init 脚本 + 文件系统续状态 + compaction；研究任务 orchestrator-worker |
| OpenAI | ChatGPT Agent = 给模型一台虚拟电脑（浏览器 + 终端 + 隔离 + 权限门）；Codex 开放 harness 平台；Skills 打包扩展 |
| Manus | 上下文工程教科书：不微调，全靠 harness |
| Cognition (Devin) | 反多 agent：单线程 + 上下文压缩 |
| Google | ADK 把 workflow 原语产品化（sequential/parallel/loop） |
| 字节 | 双轨：扣子低代码工作流平台（非程序员）+ Eino 代码线（DeepAgent + interrupt/resume 人工审批） |
| 腾讯 | 元宝 C 端；tRPC-Agent-Go 给 B 端（graph + Cube 沙箱 + eval 包） |
| 阿里 | 百炼托管 + AgentScope 低代码 + Spring AI Alibaba 吃 Java 存量 |

### 4. 国内外取向差异

1. 国外偏 **harness/开发者工具思维**（Claude Code、Codex、Devin），“模型强则 harness 薄”。
2. 国内偏 **平台化思维**（扣子/百炼/AgentScope 低代码先行）；B 端刻意压低自主性、抬高可控性——是给企业客户的可审计性设计，不是技术落后。
3. 正在收敛到同一套原语：模型网关、工具/MCP、上下文管理（compaction/记忆/文件系统）、子 agent 隔离、eval、观测。

> **设计复盘框架**：先分类（workflow vs agent）→ 核心循环极简 → 上下文工程（KV-cache / compaction / 文件系统）→ 工具设计（ACI）→ eval 驱动 → 护栏（权限门 + 沙箱）。

## 五、实践落地：零依赖纯 Go mini-agent

把上面五条原则落成一个极简的零依赖纯 Go 实现（单文件 `main.go` + `go.mod` + 沙箱目录 `./data/`）：

- 纯 Go + `net/http` 直连 Anthropic Messages 兼容协议，复用标准 `ANTHROPIC_*` 环境变量；密钥仅从 env 读取、只进请求头。
- 三个工具：`current_time` / `calculator` / `read_file`（沙箱路径严格锁定在 `./data` 内）。
- 实测验证：
  1. 全工具链 3 步闭环（并行工具调用 → 链式计算 → 总结），上下文 2 → 4 → 6 turns 只追加不修改；
  2. 沙箱越界（`data/../main.go`）被拦截，报错作为 `is_error` `tool_result` 回灌上下文，模型下一轮自动修正路径——印证 ACI 错误引导原则。
- 核心代码结构（一一对应五原则）：`run()`（循环 + append-only）→ `toolDefs()` + `registry`（工具层）→ `execTool` / `toolErr`（错误回灌）→ `readFile`（权限边界）→ `chat()`（底层本质就是一次 HTTP POST）。
- **踩坑记录**：部分 CLI 客户端在环境变量中会给模型名附加专用别名后缀（如 `[1M]`），直连裸 API 时会返回 400“模型不存在”；解析 `ANTHROPIC_MODEL` 时自动剥离方括号后缀，或提供独立的 `AGENT_MODEL` 覆盖即可规避。

## 参考

- [Anthropic《Building Effective Agents》](https://www.anthropic.com/research/building-effective-agents)
- [Anthropic《How we built our multi-agent research system》](https://www.anthropic.com/research/multi-agent-research-system)
- [Anthropic《Effective harnesses for long-running agents》](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)
- [Manus《Context Engineering for AI Agents》](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus)
- [Cognition《Don't Build Multi-Agents》](https://cognition.com/blog/dont-build-multi-agents)
- [OpenAI《Harness engineering》](https://openai.com/index/harness-engineering/)
- [LangGraph 生产案例](https://www.langchain.com/built-with-langgraph)
- [Go AI 框架对比（Genkit / Encore）](https://encore.dev/articles/best-go-framework-for-building-ai-agents)
- [Eino 官方生产实践](https://cloudwego.io/zh/docs/eino/overview/bytedance_eino_practice)
