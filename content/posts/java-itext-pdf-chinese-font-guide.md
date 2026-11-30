---
title: "告别PDF中文乱码：iText与Spring Boot的终极解决方案"
date: 2025-10-13
updated: 2025-10-13
description: "结合项目实战经验，提供一个详尽、可复现的解决方案，通过多层回退的字体加载策略，彻底解决Java iText库生成PDF时的中文乱码和不显示问题。"
tags: ["Java","iText","PDF","后端开发","问题解决"]
category: "后端技术"
type: note
draft: false
cover: "/image/covers/java-itext-pdf-chinese-font-guide.svg"
---
## 前言

在Java应用中生成PDF是一项常见的需求，尤其是在企业级项目中，如生成报告、合同、发票等。iText作为Java领域最流行的PDF处理库之一，功能强大，但对于很多初学者来说，“中文乱码”或“中文不显示”几乎是无法绕过的难题。本文将结合我在“法律智能助手”项目中生成合同审查报告的实战经验，提供一个详尽、可复现的解决方案，彻底告别PDF中的中文显示问题。

## 问题复现：空白的PDF报告

我的项目需要将Markdown格式的合同审查报告转换为PDF文件供用户下载。然而，在初版实现中，生成的PDF除了标题和少量英文外，所有中文内容都“消失”了，整个报告看起来几乎是空白的。

问题的核心代码位于`ReportGenerationService`：

```java
// ReportGenerationService.java (问题代码)
private PdfFont chineseFont;
private PdfFont chineseBoldFont;

@PostConstruct
public void initializeFonts() {
    try {
        // ❌ 错误：使用了完全不支持中文的西文字体
        this.chineseFont = PdfFontFactory.createFont(StandardFonts.HELVETICA);
        this.chineseBoldFont = PdfFontFactory.createFont(StandardFonts.HELVETICA_BOLD);
    } catch (IOException e) {
        log.error("Failed to load fonts", e);
    }
}
```

**根本原因**：`StandardFonts.HELVETICA`是iText内置的14种标准字体之一，这些字体都是西文字体，**完全不包含中文字形（Glyph）**。当iText尝试使用一个不包含中文字形的字体来渲染中文字符时，它无法找到对应的图形，因此只能选择忽略或渲染为空白。

## 解决方案：多层回退的字体加载策略

为了确保系统在不同操作系统（Windows, Linux, macOS）和部署环境（本地开发、Docker容器）下都能稳定地生成包含中文的PDF，我设计了一套多层回退的字体加载策略。其核心思想是：**优先使用最稳定、跨平台的方案，如果失败，则依次尝试次优方案，确保程序总能找到一个可用的字体，而不是直接崩溃。**

### 第一步：引入亚洲字体支持库

首先，确保你的Maven `pom.xml`中包含了`itext-font-asian`依赖。这个库包含了iText官方提供的一些基础亚洲字体，其中就包括我们需要的简体中文字体`STSong-Light`。

```xml
<dependency>
    <groupId>com.itextpdf</groupId>
    <artifactId>font-asian</artifactId>
    <version>8.0.5</version> <!-- 请使用与你的iText版本匹配的版本 -->
</dependency>
```

### 第二步：实现健壮的字体初始化逻辑

我重构了`initializeFonts`方法，实现了一个包含四层回退的加载逻辑。

```java
// ReportGenerationService.java (优化后)
private void initializeChineseFont() {
    log.info("Initializing PDF Chinese font support...");
    try {
        // 策略1 (首选): 使用iText亚洲字体库提供的STSong-Light
        // "UniGB-UCS2-H"是针对简体中文的预定义编码
        chineseFont = PdfFontFactory.createFont("STSong-Light", "UniGB-UCS2-H",
                PdfFontFactory.EmbeddingStrategy.PREFER_EMBEDDED);
        chineseBoldFont = PdfFontFactory.createFont("STSong-Light", "UniGB-UCS2-H",
                PdfFontFactory.EmbeddingStrategy.PREFER_EMBEDDED); // 注意：STSong没有粗体变种，这里用常规体替代
        log.info("✓ Successfully loaded Chinese font: STSong-Light (UniGB-UCS2-H)");
        return;
    } catch (IOException e1) {
        log.warn("Failed to load STSong-Light font, attempting to load from Windows system fonts...", e1);
    }

    try {
        // 策略2 (Windows后备): 尝试加载Windows系统自带的宋体(simsun.ttc)
        // .ttc是字体集合文件, ",0"表示使用其中的第一个字体
        // PdfEncodings.IDENTITY_H是通用编码，能支持更广泛的字符
        String fontPath = "C:/Windows/Fonts/simsun.ttc,0";
        if (new File(fontPath.split(",")[0]).exists()) {
             chineseFont = PdfFontFactory.createFont(fontPath, PdfEncodings.IDENTITY_H,
                    PdfFontFactory.EmbeddingStrategy.PREFER_EMBEDDED);
            // 假设黑体(simhei.ttf)也存在，作为粗体
            String boldFontPath = "C:/Windows/Fonts/simhei.ttf";
             if (new File(boldFontPath).exists()) {
                 chineseBoldFont = PdfFontFactory.createFont(boldFontPath, PdfEncodings.IDENTITY_H,
                         PdfFontFactory.EmbeddingStrategy.PREFER_EMBEDDED);
             } else {
                 chineseBoldFont = chineseFont; // Fallback
             }
            log.info("✓ Successfully loaded Chinese font from Windows system: {}", fontPath);
            return;
        }
    } catch (IOException e2) {
        log.warn("Failed to load Windows system fonts, attempting to load from classpath...", e2);
    }

    try {
        // 策略3 (Linux/Docker后备): 尝试从项目的resources/fonts目录加载预置字体
        // 这种方式需要你手动将字体文件（如 NotoSansSC-Regular.otf）放入项目中
        String fontPath = "fonts/NotoSansSC-Regular.otf";
        chineseFont = PdfFontFactory.createFont(fontPath, PdfEncodings.IDENTITY_H,
                PdfFontFactory.EmbeddingStrategy.PREFER_EMBEDDED);
        // ... 加载粗体
        log.info("✓ Successfully loaded Chinese font from classpath: {}", fontPath);
        return;
    } catch (IOException e3) {
        log.error("Failed to load any Chinese fonts from classpath, falling back to standard font.", e3);
    }
    
    // 策略4 (最终回退): 加载标准字体，并打印严重警告
    // 此时中文将无法显示，但至少保证程序不崩溃
    try {
        log.warn("⚠ All Chinese font loading strategies failed. Using standard font as fallback. CHINESE CHARACTERS WILL NOT BE DISPLAYED.");
        chineseFont = PdfFontFactory.createFont(StandardFonts.HELVETICA);
        chineseBoldFont = PdfFontFactory.createFont(StandardFonts.HELVETICA_BOLD);
    } catch (IOException e4) {
        // Should not happen
        throw new RuntimeException("Failed to load even the standard fallback font.", e4);
    }
}
```

### 第三步：应用字体

在创建PDF文档元素时，显式地应用加载好的中文字体。

```java
// 应用常规字体
Paragraph p = new Paragraph("你好，世界！").setFont(chineseFont);
document.add(p);

// 应用粗体
Paragraph title = new Paragraph("合同审查报告").setFont(chineseBoldFont).setBold();
document.add(title);
```

## 技术要点解析

### 1. 字体编码 (`Encoding`)

-   **`UniGB-UCS2-H`**: 这是iText为简体中文GB2312字符集预设的水平书写编码。使用`STSong-Light`时，这是最佳选择。
-   **`PdfEncodings.IDENTITY_H`**: 这是一个更通用的编码，适用于所有Unicode字符。当你使用自己的TrueType (`.ttf`) 或OpenType (`.otf`) 字体时，这是推荐的选择，因为它能确保所有特殊字符都能正确映射。

### 2. 字体嵌入策略 (`Embedding Strategy`)

`PdfFontFactory.EmbeddingStrategy.PREFER_EMBEDDED`

这是一个至关重要的设置。它的作用是将字体文件的**子集**（仅包含文档中使用到的字符）嵌入到PDF文件中。

-   **优点**:
    -   **跨平台一致性**：PDF在任何设备上打开都能保证正确显示，无论该设备是否安装了所需字体。对于法律合同这类严肃文档，这是必须的。
    -   **所见即所得**：彻底杜绝了“在我电脑上是好的，到客户那里就乱码了”的经典问题。
-   **缺点**:
    -   **文件体积增大**：嵌入字体会增加PDF的文件大小。不过iText的子集嵌入技术已经非常成熟，通常只会增加几十KB到几MB，对于现代应用来说完全可以接受。

**结论**：除非文件大小是极端敏感的指标，否则**永远开启字体嵌入**。

## 最终效果与验证

实施上述方案后，再次生成PDF报告：
-   ✅ PDF中所有中文内容，包括标题、段落、列表都正常显示。
-   ✅ Markdown中的粗体、斜体等样式也通过应用不同的`PdfFont`对象得以保留。
-   ✅ 日志中清晰地打印出当前生效的字体加载策略，便于问题排查。

## 总结

解决iText的PDF中文乱码问题，本质上是正确处理**字体文件**、**编码**和**嵌入策略**这三大要素。通过本文提供的多层回退加载策略，你可以构建一个足够健壮的PDF生成服务，它不仅能在你的开发机上完美运行，更能从容应对各种复杂的生产部署环境。记住，一个好的系统设计，不仅要考虑理想情况，更要为各种潜在的异常设计好优雅的回退路径。
