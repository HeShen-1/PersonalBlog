---
title: "前端视觉 #003：容器查询自适应（Container Queries）"
date: 2026-12-13
description: "遵循宏观框架归 @media、微观组件归 @container 的分工，用 container-type: inline-size、三档密度断点与 clamp()+cqi 打造真正可复用的自适应组件。"
tags: ["前端视觉", "CSS", "UI设计", "响应式布局"]
category: "前端技术"
type: post
draft: false
cover: "/image/covers/visual-daily-003-container-queries.svg"
featured: false
---

- **在线交互 Demo**：[点击直接体验（Cloudflare Pages）](https://visual.riverkits.com/issues/003-container-queries/demo.html)
- **GitHub 文档**：[查看仓库文档](https://github.com/HeShen-1/frontend-visual-daily/blob/main/issues/003-container-queries/README.md)

## 术语名片
- **容器查询（Container Queries · `@container`）**：让组件不再抬头看「整个浏览器屏幕有多宽」，而是低头测量「装我自己的父格子有多宽」，根据自身可用宽度动态切换排版结构。
- **行内尺寸容器（Inline-Size Containment · `container-type: inline-size`）**：在外层插槽上声明「我是尺寸基准容器」，只锁定水平宽度测量而不锁死高度，让内部内容依然能自然撑开高度。
- **容器查询流体单位（Container Query Units · `cqi`）**：`1cqi` 等于父容器宽度的 `1%`；配合 `clamp(最小值, 理想cqi, 最大值)`，让大数字和标题像呼吸一样随卡片格子平滑缩放，而非随整个窗口暴涨暴跌。

## 核心原理一句话
真正可复用的响应式组件 = **外层插槽声明（`container-type: inline-size`）** + **自身断点重构（`@container` 三档密度）** + **容器流体字号（`clamp() + cqi`）**；切忌在可复用卡片内部写死 `@media` 视口断点（右侧一弹 AI 抽屉或塞进窄侧栏就会当场挤爆）或误用 `container-type: size` 导致高度塌陷。

## 四维短评（UI / UX / DX / AX）
- **UI（视觉）**：同一套组件数据按父格宽度拆为三档信息密度——窄槽（`<340px`）藏起次要图表保留核心指标与全宽主按钮，中槽（`340~499px`）切为指标加精简柱图的均衡双栏，宽槽（`≥500px`）展开完整三栏展台；主指标配合 `clamp(1.25rem, 4.8cqi, 1.75rem)` 流体缩放，彻底告别窄栏里的「竖排麻花字」。
- **UX（体验）**：遵循「宏观框架归 `@media`、微观组件归 `@container`」的分工；当用户拖拽分栏线或唤出右侧 AI 副驾抽屉挤压主工作区时，卡片原地优雅降级重组，核心指标与操作始终一眼可达。
- **DX（实现要点，点到为止）**：严格遵守「父插槽声明、子卡片查询」双层分离（容器无法查询自身），在外层插槽设 `container: card-slot / inline-size`（切勿误用 `size` 导致父盒高度塌陷为 `0`），内部用 CSS Grid `grid-template-areas` 渐进重排，现代浏览器原生零 JS 依赖。
- **AX（无障碍与性能边界）**：
  - 三档形态共用同一套语义化 DOM，切忌渲染多套重复 HTML 导致屏幕阅读器双倍朗读或键盘 `Tab` 焦点丢失；
  - 浏览器 `200%` 缩放时窄槽断点可自动兜底防截断；
  - 拖拽分栏把手需配齐 `role="separator"`、`aria-valuenow` 与键盘左右方向键调宽能力。

## 使用边界
- **适合**：Bento 便当盒大小混排卡片、带右侧 AI 抽屉/详情面板的可伸缩工作区、仪表盘自定义拖拽挂件（Dashboard Widgets）、跨主栏与侧边栏复用的业务卡片。
- **避免**：整页级顶栏/侧栏宏观外壳切换（仍应由 `@media` 视口查询负责）、给容器误设 `container-type: size` 导致高度塌陷、宽度恒定不变的静态弹窗单次内容。

## AI Prompt Recipe（直接复制给开发 AI）
> 请将这张可复用数据/业务卡片改造为基于 CSS 容器查询（Container Queries）的自感知响应式组件，不要用 `@media` 视口宽度控制卡片内部布局：在外层插槽包裹层声明 `container-type: inline-size; container-name: card-slot;`（切勿使用 `size` 以免高度塌陷），并在卡片内部基于同一套语义化 DOM 划分三档 `@container card-slot` 密度形态——① 默认窄槽态（`< 340px`）：紧凑单列纵向堆叠，隐藏次要迷你图表，仅保留标题、核心指标、涨跌胶囊与全宽主按钮；② 标准双栏态（`min-width: 340px`）：采用 CSS Grid `grid-template-areas` 排为左指标 + 右精简趋势图 + 底部操作栏；③ 宽幅展台态（`min-width: 500px`）：展开为左指标、中完整趋势图与细分参数、右操作区的三栏横向布局；同时核心大数字字号采用 `clamp(1.25rem, 4.8cqi, 1.75rem)` 随容器宽度流体缩放，确保放入窄侧栏、Bento 大小格或右侧抽屉展开挤压时均无折行崩坏与横向溢出。
