---
title: "长周期应用 Harness 设计与对抗式视觉验收"
date: 2026-12-11
description: "结合 Anthropic Engineering 实战与前端重构经验，拆解 Planner/Generator/Evaluator 三 Agent 分离、文件驱动 Sprint 契约、4 维视觉评分 Rubric 与 Harness 减法铁律。"
tags: ["Agent", "Harness", "AI编程", "UI设计", "工程实践"]
category: "人工智能"
type: post
draft: false
cover: "/image/covers/long-running-app-harness-and-adversarial-visual-qa.svg"
featured: true
---

> 精读自 Anthropic Engineering《Harness design for long-running apps》，结合全站前端重构实践与 [AI 生成高质量 UI 与三层视觉验收闭环](/blog/ai-ui-three-layer-visual-verification/) 提炼。

## 一、核心痛点：为什么单 Agent 搞不定长周期全栈应用

1. **上下文退化与“上下文焦虑（Context Anxiety）”**
   - 上下文逼近上限时，部分模型（如 Sonnet 4.5）不仅连贯性下降，还会提前草草收尾。
   - **Compaction vs Context Reset**：原地压缩保留连续性但残留焦虑；彻底重置 + 结构化交接文档能根治焦虑，但编排和 Token 成本更高。
2. **自评偏差（Self-Evaluation Bias）**
   - 生成者评价自己产出时，会系统性“自信夸赞平庸结果”，在没有二元单测的主观 UI 任务中尤其致命。
   - **解法**：受 GAN 启发，物理分离 **Generator（生成者）** 与 **Evaluator（评估者）**——把独立评审调教得苛刻，远比让生成者自我批判容易。

---

## 二、核心架构：三 Agent 分离 + 文件通信 + Sprint 契约

- **Planner（规划者）**：将 1–4 句需求扩展为完整产品 Spec；**只写产品上下文与高层技术设计，刻意不写细粒度实现**，防止早期技术细节出错后向下游级联污染。
- **Generator（生成者）**：增量编码 + Git 版本控制，交付前先自检。
- **Evaluator（评估者）**：配备 **Playwright MCP**，像真实用户一样点击、交互、截图、测 API 和查库；按硬阈值打分，不达标则输出精确到路由/行号的缺陷报告打回。
- **Sprint Contract（文件驱动契约）**：每个 Sprint 动手前，Generator 提“做什么 + 如何验证”，Evaluator 审查博弈至达成一致，通过**读写文件**完成跨 Agent 通信。

---

## 三、如何把“主观视觉质量”转化为可评分闭环

1. **4 维带权 Rubric + Few-shot 校准**
   - **Design quality（高权重）**：色彩、排版、布局、意象是否形成统一氛围与辨识度。
   - **Originality（高权重）**：是否有刻意的设计决策，重罚模板感与典型 AI slop（如白卡配紫蓝渐变）。
   - **Craft（基础项）**：字号层级、间距一致、对比度。
   - **Functionality（基础项）**：不靠猜就能理解界面、找到主操作并完成任务。
   - 准则同时给 Generator 和 Evaluator，并用带分数拆解的 **Few-shot 示例**校准评审，防多轮评分漂移。
2. **动态交互验收 + Refine / Pivot 策略**
   - 必须通过 Playwright 实机漫游交互，而非只看静态截图。
   - 每轮后做战略决策：趋势向好则微调（Refine），路线不行则推倒换风格（Pivot）。
3. **关键反直觉发现**
   - **措辞即风格导向**：评分标准里的措辞（如 `museum quality`）会在第 1 轮未收到反馈前就直接牵引视觉风格收敛。
   - **开箱即用的 LLM 是糟糕的 QA**：早期模型会发现真 Bug 后“自我说服这不是大事并放行”；必须通过**读 Evaluator 日志 → 找人机判断分歧 → 迭代 QA Prompt** 多轮调教。

---

## 四、量化对比与 Harness 减法原则

| 方案 | 模型 | 耗时 | 成本 | 效果 |
| :--- | :--- | :--- | :--- | :--- |
| Solo 单 Agent（2D 游戏制作器） | Opus 4.5 | 20 min | $9 | 表面能看，但核心玩法断连、布局浪费 |
| Full Harness V1（16 功能 / 10 Sprint） | Opus 4.5 | 6 hr | $200 | 视觉统一、内置 AI 能力、核心可玩；单轮契约 27 项验收精准抓出代码行级与路由 Bug |
| V2 精简 Harness（浏览器 DAW） | Opus 4.6 | 3h 50m | $124.70 | 移除 Sprint 拆解，Build 2h7m（$71）+ 3 轮 QA（每轮仅 $3–4，占比 <9%）精准拦住空桩交互 |

**Harness 演进铁律**：
- Harness 的每个组件本质都在编码“当前模型做不到什么”的假设，模型升级后必须做**消融减法**（一次拆一个组件并验证，不要一口气全砍）。
- Sonnet 4.5 → Opus 4.5 移除 Context Reset；Opus 4.5 → Opus 4.6 移除 Sprint 拆解、改为终局多轮 QA（但保留 Planner 防止范围缩水）。
- Evaluator 的 ROI 取决于任务是否落在“模型单干可靠边界”之外：在“最后一公里空桩/深层交互”上极具性价比。

---

## 五、前端工程落地启发

- **把 [AI 生成高质量 UI 与三层视觉验收闭环](/blog/ai-ui-three-layer-visual-verification/) 升级为对抗式 Evaluator**：生成页面代码的 Worker 与验收 Agent 严格隔离，避免自评放水；验收强依赖 Playwright 真实点击流 + 截图 + API 状态核对，专抓“页面能看但交互是空桩”。
- **视觉 Rubric 锚点化**：在 `DESIGN.md` 基础上补 2–3 张已通过/被打回的真实页面截图做 Few-shot 校准，显式拉高“全站一致性”与“去 AI 味”权重。
- **模块改造前签轻量契约**：改动前落盘契约文件（范围 + 关键交互路径 + 验收硬阈值），连续两轮微调停滞时允许直接 Pivot。
- **定期审视编排承重墙**：随底层模型升级，逐项清理冗余门禁，把预算集中在最后一公里交互验收上。
