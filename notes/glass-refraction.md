# 玻璃折射:实测结论(2026-12)

目标是"轮廓处轻微折射变形,呈现液态感"。下面是直接在前端跑出来的结果,
不是推测。每条都附了测量方法与数字,便于以后有人想再试时省掉重复劳动。

## 结论先说

**在 Chrome 的 `backdrop-filter` 里做不到"只在轮廓弯"的透镜。** 原因不是写法,
而是拿不到元素自身的几何信息。可用的替代只有"整块均匀扰动",代价是整块背景被搅动,
观感更像水波毛玻璃,不像厚玻璃的折射边。

所以最终方案是:五层 CSS 玻璃 + 轮廓色散(青/品红 0.5px 分离)+ 1px 亮边内高光,
**不做像素位移**。`.glass-refract::after` 里那点色散是把"边缘"卖出去的主要手段。

## 四个实验

### 1. `backdrop-filter` 能不能引用 SVG 滤镜 —— 能

```html
<svg><filter id="f"><feFlood flood-color="#ff0000"/></filter></svg>
<div style="backdrop-filter: url(#f)"></div>
```

元素区域被刷成纯红。说明滤镜的 `SourceGraphic` 确实是元素背后的画面,
不需要自己持有背景像素。

### 2. `feTurbulence` + `feDisplacementMap` 能不能真的位移背景 —— 能

用 `baseFrequency≈0.02` 的湍流当位移图,`scale=40`,元素背后的内容被搅出明显条纹。

### 3. `feImage` 引用 data: URL 当位移图 —— **不能**

同样是位移滤镜,只把 `in2` 换成 `feImage href="data:image/png;base64,..."`,
**像素差 0.00/255(最大 0)**。滤镜完全不加载外部位图。

这一条判死了"按元素尺寸现画一张圆角矩形位移图"的方案——
那是唯一能做出径向透镜的做法。

### 4. 用 `SourceAlpha` 腐蚀出边缘环 —— **不能**

思路:backdrop-filter 里的 `SourceAlpha` 若是元素自身形状,就能
`feMorphology erode` + `feComposite out` 得到轮廓环,把扰动限制在环内,与尺寸无关。

```html
<feMorphology in="SourceAlpha" operator="erode" radius="20" result="eroded"/>
<feComposite in="SourceAlpha" in2="eroded" operator="out" result="ring"/>
```

实测同样是 **0.00/255**。`SourceAlpha` 拿到的是背景图(整块不透明),
不是元素自己的圆角矩形,所以腐蚀得到的是滤镜区域边界、甚至什么都得不到。

### 5. 补充:把 `url()` 和模糊写在同一条 `backdrop-filter` 里 —— 会被丢弃

`backdrop-filter: url(#f) blur(18px) saturate(180%)` 实测与"没有滤镜"差 **0.35/255**;
把模糊/饱和度挪进滤镜图内部、只留 `backdrop-filter: url(#f)` 后仍然无效。

也就是说 `url()` 只有在 probe 那种裸元素上才可靠,在真实站点结构里(固定定位、
带背景与伪元素、祖先有 transform)会被静默吞掉。这一条也解释了为什么网上那些
"liquid glass CSS" 演示通常只有一个独占的、尺寸固定的展示区。

## 如果以后还要做真透镜

唯一干净的路是**自己持有背景像素**:

1. 背景层改成 `<canvas>` / WebGL,把背景图渲染进去
2. 玻璃面板用 shader 采样这张纹理,按圆角矩形的 SDF 算折射方向,做色散
3. DOM 文字浮在上面

代价:背景不能再是 CSS `background-image`,换背景/视差要重写;移动端 GPU 压力大;
SEO 不受影响但"静态站"的简单性没了。67 篇文章的博客不值得,记录下来供以后判断。

## 现在生效的玻璃层次

见 `app/styles/glass.css`:

| 层 | 实现 |
|---|---|
| L1 模糊/饱和 | `backdrop-filter: blur(28px) saturate(180%)` |
| L2 色层 | 白 10% + 暗 12% 双向渐变 |
| L3 厚度 | 1px 边 + 顶部 1px 高光 + 左右/底部内阴影 |
| L4 落影 | `0 12px 32px -12px rgba(0,0,0,.55)` |
| L5 轮廓 | `.glass-refract::after` 的青色/品红 0.5px 色散 |
