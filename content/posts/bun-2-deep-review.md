---
title: "Bun 2.0深度评测：Anthropic收购后的JS运行时新格局"
date: 2026-06-22
description: "Bun 2.0性能实测(HTTP 185K req/s, 冷启动38ms, npm install 2.1s)、99.7% Node.js兼容率、内置SQLite/PostgreSQL/Redis，以及Anthropic收购后的AI-native路线图与Node.js/Deno对比。"
tags: ["Bun","JavaScript","运行时","Node.js","性能"]
category: "开发工具"
type: note
draft: false
cover: "/image/covers/bun-2-deep-review.svg"
---
## 重大事件：Anthropic收购Bun

2025年12月，Anthropic收购了Bun的开发公司Oven。这是JS运行时领域最大的变数——Bun从此获得了强大的机构支持，并与AI辅助开发（Claude Code、Claude Agent SDK）深度对齐。

2026年1月，**Bun 2.0稳定版**正式发布，标志着从"快但有时脆弱的实验工具"到**生产级JavaScript运行时**的成熟。

## 性能实测

| 指标 | Bun 2.0 | Deno 3.0 | Node.js 24 |
|------|---------|----------|------------|
| HTTP "Hello World" (req/s) | **~185,000** | ~142,000 | ~78,000 |
| JSON API (req/s) | **~124,000** | ~98,000 | ~67,000 |
| 冷启动 (HTTP Server) | **~38ms** | ~52ms | ~148ms |
| npm install (800 deps) | **2.1s** | pnpm 12.4s | npm 28.7s |
| 空闲内存 | ~30MB | ~35MB | ~55MB |
| Lambda冷启动 | **~156ms** | - | ~245ms |

## 核心新特性

### 1. 99.7% Node.js兼容
- Top 1000 npm包通过率：**99.2%**
- 支持Next.js、Remix、Fastify、Nest.js、Express
- 剩余不兼容：`node:v8`序列化、`node:domain`等冷门API

### 2. 内置数据库
```typescript
// SQLite — 4x faster than better-sqlite3
import { Database } from "bun:sqlite"
const db = new Database("mydb.sqlite")

// PostgreSQL 原生驱动
import { Client } from "bun:postgres"

// Redis 客户端
import { Redis } from "bun:redis"
```

### 3. 零配置前端开发
```bash
bun dev          # 替代 vite dev
bun build        # 10,000 React组件 <270ms
bun test         # Jest兼容API，启动5-8x更快
```

### 4. Bun Shell
```typescript
// 在JS中写跨平台Shell脚本
import { $ } from "bun"
await $`ls -la`
const result = await $`git status`.text()
```

### 5. 安全与加密
```typescript
// 内建argon2id/bcrypt，无需原生编译
const hash = await Bun.password.hash("password")
const valid = await Bun.password.verify("password", hash)
```

### 6. 单文件可执行
```bash
bun compile ./src/index.ts --outfile mycli
# 生成独立可执行文件，无运行时依赖
```

## 架构对比

| 维度 | Node.js | Bun 2.0 |
|------|---------|---------|
| **JS引擎** | V8 (Chrome) | JavaScriptCore (Safari) |
| **实现语言** | C++ | **Zig**（核心正在重写为Rust） |
| **事件循环** | libuv | 自定义Zig实现 + `io_uring` |
| **包管理器** | 外部 (npm/yarn/pnpm) | **内置原生** |
| **测试运行器** | node:test | **内置（Jest兼容）** |
| **打包器** | 外部 | **内置** |
| **单二进制** | ❌ | ✅ |

## 当前弱点

- **长时间稳定性**：运行数天报告有内存泄漏；无正式LTS
- **调试**：无Chrome DevTools集成；仅 `bun --inspect` WebSocket调试器
- **APM**：Datadog/New Relic/Sentry仅实验性支持
- **Windows**：改进但仍可能有边缘情况
- **原生C++插件**：N-API部分兼容；`ssh2`、`node-canvas`仍可能有问题
- **Zig→Rust重写**：短期增加不确定性

## 何时选Bun 2.0

✅ **最佳**：Serverless/Edge函数、高吞吐API、CLI工具、Monorepo工具链、实时WebSocket、快速原型、CI/CD管道

⚠️ **需谨慎**：需要5年+企业LTS、深度依赖原生C++插件、大型现有Next.js代码库、Windows为主力的团队

## Node.js vs Deno vs Bun 2026速查

| | Node.js 24 | Deno 3.0 | Bun 2.0 |
|---|---|---|---|
| **性能** | 基线 | 1.5-2x | **2-3x** |
| **兼容性** | 100% | ~90% | 99.2% |
| **LTS** | ✅ 到2029 | ✅ | ❌ |
| **包管理** | npm/pnpm | 内置 | **内置（最快）** |
| **类型支持** | 外部 | **原生TS** | **原生TS** |
| **企业就绪** | ✅✅✅ | ✅ | 🟡 |
