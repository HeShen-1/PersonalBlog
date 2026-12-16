---
title: "AI 生成高质量 UI 与三层视觉验收闭环"
date: 2026-12-11
description: "结合本地实测总结的四阶段 UI 生成工序与三层视觉验收闭环：impeccable detect 静态扫描、无头 Chrome 截图读图与 iframe OOB 出界检测脚本。"
tags: ["前端视觉", "UI设计", "AI编程", "工程实践"]
category: "前端技术"
type: post
draft: false
cover: "/image/covers/ai-ui-three-layer-visual-verification.svg"
featured: true
---

> 沉淀自灵感复盘及本地实测（GLM-5.4 + 无头 Chrome + `impeccable detect`）。

## 一、核心原则：四阶段工序 + 三层验收闭环

### 1. 四阶段生成工序
1. **参考与 Token 契约**：先定 `DESIGN.md`（调色板角色、字体搭配、字号阶梯、4px 间距网格、圆角层级、动效曲线），确认后再写代码。
2. **现成组件拼装**：优先 `npx shadcn@latest add <组件名>`，按 token 换颜色、字体与圆角，不凭空发明布局。
3. **黑名单代替形容词**：禁用“高级感/简约大气”，改用明确流派（如 Apple 纯白 / Dieter Rams）+ 可检查的视觉黑名单。
4. **最坏数据与真机渲染验收**：用超长字符串、空状态、极端数字、极窄宽度跑三层验收闭环。

### 2. 三层互补验收闭环（本地实测结论）
| 层级 | 工具 / 手段 | 擅长抓什么 | 盲区（由下一层兜底） |
| :--- | :--- | :--- | :--- |
| **第一层：静态扫描** | `npx -y impeccable detect`（62 条规则，离线免费） | AI 味配色、外发光、眉标题、嵌套卡片、过小字号（<10px）、低对比度、滥用字体（Inter） | 抓不到语义层（假人名/emoji/同款三卡片）与渲染层（遮挡、裁切、重叠、脚本白屏） |
| **第二层：截图读图** | 无头 Chrome 渲染截图 + 模型读图 | 元素遮挡、文字重叠、白边穿帮、多余小字、异常数字格式（如千分位错误） | 盲测时易漏“按钮轻微超出屏幕被裁”，且会附带较多主观风格意见 |
| **第三层：OOB 脚本** | `iframe` 精确视口 + `getBoundingClientRect` 探测 | 100% 精准兜底元素左右出界被裁切 | 仅查几何出界，不判断视觉美观 |

---

## 二、常用命令与实测脚本

### 1. `impeccable detect` 静态检查
```bash
npx -y impeccable detect src/                                   # 扫描目录
npx -y impeccable detect --changed                              # 仅查 git 改动的界面文件
npx -y impeccable detect index.html --json > /tmp/detect.json   # 导出 JSON 交给 Agent 逐条修到 0
```

### 2. 无头 Chrome 渲染截图（必带独立 profile）
```bash
google-chrome --headless=new --user-data-dir=/tmp/shot-profile \
  --window-size=390,844 --force-device-scale-factor=2 \
  --hide-scrollbars --screenshot=/tmp/shot.png "file://$PWD/index.html"
```
> 注意：`--user-data-dir=/tmp/shot-profile` 必带，防止污染个人 Chrome 配置；多屏单文件 HTML 每屏需包独立 IIFE，避免顶层 `const` 冲突静默白屏。

### 3. OOB（元素出界）精确检测
直接对 `index.html` 跑 `--window-size=390,844 --dump-dom` 时，无头 Chrome 实际视口为 `500×757`（会导致 400px 按钮漏报）。必须套一层固定宽高的 `iframe` 外壳：

1. 建外壳 `oob.html`：
```html
<!doctype html><html><head><meta charset="utf-8"><title>OOB pending</title></head>
<body style="margin:0">
<script>addEventListener('message', e => { if (typeof e.data === 'string' && e.data.startsWith('OOB ')) document.title = e.data; });</script>
<iframe src="index.html" width="390" height="844" style="border:0"></iframe>
</body></html>
```
2. 在 `index.html` 的 `</body>` 前临时插入探测脚本（查完删掉）：
```html
<script>
  const vw = document.documentElement.clientWidth;
  const out = [...document.querySelectorAll('body *')].filter(el => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && (r.right > vw + 0.5 || r.left < -0.5);
  }).map(el => `${el.tagName.toLowerCase()}.${el.className} left=${el.getBoundingClientRect().left.toFixed(1)} right=${el.getBoundingClientRect().right.toFixed(1)}`);
  parent.postMessage('OOB ' + vw + ' ' + JSON.stringify(out), '*');
</script>
```
3. 执行检测：
```bash
google-chrome --headless=new --user-data-dir=/tmp/shot-profile \
  --window-size=800,900 --virtual-time-budget=3000 \
  --dump-dom "file://$PWD/oob.html" | grep -o '<title>[^<]*'
```

---

## 三、可直接复用的提示词

### 1. 业务前端开发开头提示词（`DESIGN.md` + 现成组件 + 静态扫描）
```text
先读 DESIGN.md（没有就先只给我一份 token 表：调色板角色、字体、字号阶梯、4px 间距、圆角、动效曲线），等我确认再写代码。
组件用现成的：npx shadcn@latest add <组件名>，按 token 换颜色、字体、圆角，不要自己发明布局。
写完跑 npx -y impeccable detect <目录>，报出的问题逐条修到 0，再给我看。
```

### 2. 移动端单屏原型提示词（已修正 WCAG 对比度与安全区数值）
```text
# 角色
你是资深 iOS 设计工程师，风格克制、排版精确。

# 任务
为【产品定位】做 1 个核心主屏，逻辑视口 390×844，输出单文件 HTML，零外部依赖。

# 视觉
- 流派：【例如：Apple 纯白风】。背景 #FFFFFF 或 #F5F5F7，主文字 #111111，层次只用 1px 细描边区分。
- 强调色全局只 1 个，只用在核心按钮和关键激活状态。
- 次级文字不透明度不低于 60%（保证浅色底满足 WCAG AA 4.5:1）。
- 黑名单：蓝紫渐变、霓虹外发光、背景光晕、装饰性同心圆环、黑金“VIP 风”、黑底黄字按钮、卡片嵌套、用 CSS 或 Canvas 硬画写实物体。
- 一屏只留 1 个视觉主角 + 1 个核心交互区。
- 不要装饰性英文小字、编造的编号、技术参数、模块副标题；图片上不叠字。
- 字体用系统字体栈；所有数字用 tabular-nums 对齐。
- 顶部留 47px 状态栏区域（真机用 env(safe-area-inset-top)），左右边距 22px。

# 交互
- 默认态、按压或拖拽态、切换态三种状态都要有，按压带自然阻尼。
- 动效统一 cubic-bezier(0.22, 1, 0.36, 1)。

# 交付前自检（必须做，做完再回复我）
1. 跑：google-chrome --headless=new --user-data-dir=/tmp/shot-profile --window-size=390,844 --force-device-scale-factor=2 --hide-scrollbars --screenshot=/tmp/shot.png "file://$PWD/index.html"
2. 打开 /tmp/shot.png 逐项检查：元素被裁切或跑出屏幕（每个按钮两端的圆角都要在画面内）；文字重叠、被遮挡；白边或未处理干净的底色；多余小字；数字对齐。
3. 有问题就改，重截，再看，全部通过才交付。
```

---

## 四、已实测避坑清单

- **不建议装 `taste-skill`（`Leonxlnx/taste-skill`）**：定位偏公司官网而非 App UI，体量极重（`SKILL.md` ~31KB / ~7.7k token，1,631 个文件），且带超时 600s 的 Stop hook（`gate.mjs`）。
- **控制设计技能数量**：同时触发多个重型设计技能会占用 ~18k token 且规则高度重叠；日常只保留 `impeccable detect` + `DESIGN.md` 即可。
- **`web-design-guidelines` 正确安装方式**：`npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines`（或直接下载 `AGENTS.md` 常驻，约 8 KB）。
