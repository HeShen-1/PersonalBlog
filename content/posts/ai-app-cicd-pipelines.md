---
title: "AI 应用 CI/CD 流水线最佳实践"
date: 2025-01-22
description: "将 AI/LLM 应用纳入现代软件工程流程是确保产品质量和开发效率的关键。详细介绍如何构建完整的 AI 应用 CI/CD 流水线，包括 RAG 管道测试、LLM 集成测试、提示词部署工作流、模型版本管理以及生产环境监控。"
tags: ["AI","CI/CD","DevOps","LLM","测试"]
category: "运维部署"
type: note
draft: false
cover: "/image/covers/ai-app-cicd-pipelines.svg"
---
> 作者：River
> 
> 将 AI/LLM 应用纳入现代软件工程流程是确保产品质量和开发效率的关键。与传统软件不同，AI 应用需要专门的测试策略、模型版本控制和持续评估机制。本文将详细介绍如何构建完整的 AI 应用 CI/CD 流水线，包括 RAG 管道测试、LLM 集成测试、提示词部署工作流、模型版本管理以及生产环境监控。

## 一、AI 应用 CI/CD 架构概览

### 1.1 传统 CI/CD 与 AI CI/CD 的核心差异

传统软件的 CI/CD 流水线侧重于代码编译、单元测试和部署验证，这些流程具有良好的确定性和可重复性。然而，AI 应用的核心——大语言模型——具有固有的不确定性和复杂性，这带来了全新的挑战。

**输出不确定性**：同样的输入可能产生略有不同的输出，这使得传统的精确匹配测试失效。我们需要采用语义相似度、置信度评分等软性指标来评估结果质量。

**评估复杂性**：AI 应用的质量不仅取决于代码正确性，还取决于检索相关性、生成准确性、响应一致性等多个维度。这需要专门的评估框架和指标体系。

**模型依赖管理**：AI 应用通常依赖外部模型服务，模型的更新可能直接影响应用行为。流水线需要包含模型版本控制和回滚机制。

**成本监控**：LLM API 调用是主要的成本来源，流水线需要包含成本预算和实际消耗的追踪。

### 1.2 完整流水线架构

一个完整的 AI 应用 CI/CD 流水线应包含以下核心阶段：

```yaml
# AI 应用 CI/CD 流水线架构
流水线阶段:
  - 阶段一: 代码质量检查
      - 单元测试
      - 类型检查
      - 代码风格检查
  
  - 阶段二: AI 组件测试
      - RAG 管道评估（检索 + 生成）
      - 提示词质量测试
      - 多轮对话一致性测试
  
  - 阶段三: 集成测试
      - 端到端流程测试
      - 延迟和吞吐量测试
      - 资源消耗测试
  
  - 阶段四: 质量门禁
      - 评估指标阈值检查
      - 成本预算验证
      - 安全扫描
  
  - 阶段五: 部署
      - 分阶段发布（Canary → Staging → Production）
      - 监控配置
      - 回滚策略
```

## 二、GitHub Actions 实战配置

### 2.1 基础 CI 配置

```yaml
# .github/workflows/ai-app-ci.yml
name: AI Application CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  PYTHON_VERSION: '3.11'
  LANGCHAIN_TRACING_V2: true

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: 设置 Python 环境
        uses: actions/setup-python@v5
        with:
          python-version: ${{ env.PYTHON_VERSION }}
          cache: 'pip'
      
      - name: 安装依赖
        run: |
          pip install -r requirements.txt
          pip install pytest pytest-langsmith ragas
      
      - name: 运行单元测试
        run: pytest tests/unit/ -v --tb=short
      
      - name: 运行集成测试
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
          LANGCHAIN_API_KEY: ${{ secrets.LANGCHAIN_API_KEY }}
        run: pytest tests/integration/ -v
      
      - name: 生成测试数据集
        run: |
          python scripts/generate_testset.py \
            --output tests/data/testset.json \
            --size 100
```

### 2.2 RAG 管道评估配置

```yaml
# .github/workflows/rag-evaluation.yml
name: RAG Pipeline Evaluation

on:
  workflow_run:
    workflows: ["AI Application CI"]
    types: [completed]
    branches: [main]

jobs:
  evaluate-rag:
    runs-on: ubuntu-latest
    if: ${{ github.event.workflow_run.conclusion == 'success' }}
    strategy:
      fail-fast: false
      matrix:
        model: [gpt-4o, gpt-4o-mini]
    steps:
      - uses: actions/checkout@v4
      
      - name: 设置 Python 环境
        uses: actions/setup-python@v5
        with:
          python-version: ${{ env.PYTHON_VERSION }}
      
      - name: 安装评估依赖
        run: |
          pip install -r requirements.txt
          pip install ragas langsmith openai
      
      - name: 运行 RAG 评估
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
          LANGCHAIN_API_KEY: ${{ secrets.LANGCHAIN_API_KEY }}
          MODEL_NAME: ${{ matrix.model }}
        run: |
          pytest tests/eval/rag_pipeline.py \
            --model=${{ matrix.model }} \
            --testset=tests/data/testset.json \
            --output=eval_results/${{ matrix.model }}/
      
      - name: 检查质量门禁
        run: |
          python scripts/check_metrics.py \
            --results=eval_results/${{ matrix.model }}/metrics.json \
            --thresholds=eval_results/thresholds.yaml
      
      - name: 上传评估结果
        uses: actions/upload-artifact@v4
        with:
          name: eval-results-${{ matrix.model }}
          path: eval_results/
```

### 2.3 分阶段部署配置

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  workflow_run:
    workflows: ["RAG Pipeline Evaluation"]
    types: [completed]
    branches: [main]

jobs:
  deploy-staging:
    runs-on: ubuntu-latest
    if: ${{ github.event.workflow_run.conclusion == 'success' }}
    steps:
      - uses: actions/checkout@v4
      
      - name: 部署到 Staging 环境
        env:
          LANGCHAIN_API_KEY: ${{ secrets.LANGCHAIN_API_KEY }}
          ENV: staging
        run: |
          langsmith deploy \
            --project=my-rag-app \
            --environment=staging \
            --branch=${{ github.ref_name }}
      
      - name: Staging 健康检查
        run: |
          curl -f https://staging-api.example.com/health || exit 1
  
  staging-evaluation:
    needs: deploy-staging
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Staging 环境评估
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
          LANGCHAIN_API_KEY: ${{ secrets.LANGCHAIN_API_KEY }}
        run: |
          # 等待服务稳定
          sleep 60
          
          # 运行生产级评估
          pytest tests/eval/production_simulation.py \
            --env=staging \
            --duration=1800  # 30 分钟
      
      - name: 验证生产就绪度
        run: |
          python scripts/verify_production_readiness.py \
            --staging-report=eval_results/staging/report.json
  
  deploy-production:
    needs: staging-evaluation
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: 创建发布标签
        uses: actions/create-release@v1
        with:
          tag_name: v${{ github.run_number }}
          release_name: Release ${{ github.run_number }}
          body: |
            ## 更新内容
            - 改进检索精度
            - 优化响应延迟
            - 新增评估指标监控
          
      - name: 部署到生产环境
        env:
          LANGCHAIN_API_KEY: ${{ secrets.LANGCHAIN_API_KEY }}
        run: |
          langsmith deploy \
            --project=my-rag-app \
            --environment=production \
            --canary=0.10  # 10% 金丝雀流量
      
      - name: 生产环境健康检查
        run: |
          for i in {1..10}; do
            if curl -f https://api.example.com/health; then
              echo "服务健康"
              exit 0
            fi
            echo "等待服务启动... ($i/10)"
            sleep 10
          done
          echo "健康检查失败"
          exit 1
```

## 三、RAG 管道测试策略

### 3.1 RAGAS 评估框架

RAGAS（Retrieval-Augmented Generation Assessment）是专为 RAG 系统设计的评估框架，提供了全面的评估指标体系。

```python
# tests/eval/rag_pipeline.py
import pytest
from ragas import evaluate
from ragas.metrics import (
    ContextPrecision,
    ContextRecall,
    Faithfulness,
    AnswerRelevancy,
    NoiseSensitivity
)
from ragas.testset import TestsetGenerator

class TestRAGPipeline:
    """RAG 管道完整评估测试类"""
    
    @pytest.fixture
    def rag_chain(self):
        """创建 RAG 链实例"""
        from my_app import create_rag_chain
        return create_rag_chain()
    
    @pytest.fixture
    def test_dataset(self):
        """加载测试数据集"""
        import json
        with open("tests/data/testset.json", "r") as f:
            return json.load(f)
    
    def test_context_precision(self, rag_chain, test_dataset):
        """
        测试检索精度：衡量检索到的文档与查询的相关程度
        
        Context Precision 计算检索结果中相关文档的排名加权平均
        高分意味着相关文档排在前面
        """
        results = evaluate(
            dataset=test_dataset,
            metrics=[ContextPrecision()],
            llm="gpt-4o"
        )
        
        assert results["context_precision"] >= 0.80, \
            f"检索精度 {results['context_precision']:.2f} 低于阈值 0.80"
        
        return results
    
    def test_context_recall(self, rag_chain, test_dataset):
        """
        测试检索召回率：衡量所有相关文档被检索到的比例
        
        Context Recall 检查ground truth中的信息是否都能在检索结果中找到
        """
        results = evaluate(
            dataset=test_dataset,
            metrics=[ContextRecall()],
            llm="gpt-4o"
        )
        
        assert results["context_recall"] >= 0.75, \
            f"检索召回率 {results['context_recall']:.2f} 低于阈值 0.75"
        
        return results
    
    def test_faithfulness(self, rag_chain, test_dataset):
        """
        测试忠实度：检查回答是否基于检索到的上下文
        
        Faithfulness 衡量生成的回答是否真正使用了检索到的信息
        而不是模型自己的知识（可能过时或不准确）
        """
        results = evaluate(
            dataset=test_dataset,
            metrics=[Faithfulness()],
            llm="gpt-4o"
        )
        
        assert results["faithfulness"] >= 0.85, \
            f"忠实度 {results['faithfulness']:.2f} 低于阈值 0.85"
        
        return results
    
    def test_answer_relevancy(self, rag_chain, test_dataset):
        """
        测试回答相关性：衡量回答与问题的相关程度
        
        Answer Relevancy 检查回答是否真正回答了用户的问题
        而不是在绕圈子或偏离主题
        """
        results = evaluate(
            dataset=test_dataset,
            metrics=[AnswerRelevancy()],
            llm="gpt-4o"
        )
        
        assert results["answer_relevancy"] >= 0.75, \
            f"回答相关性 {results['answer_relevancy']:.2f} 低于阈值 0.75"
        
        return results
    
    def test_end_to_end(self, rag_chain, test_dataset):
        """
        端到端完整测试：运行所有指标的综合评估
        """
        results = evaluate(
            dataset=test_dataset,
            metrics=[
                ContextPrecision(),
                ContextRecall(),
                Faithfulness(),
                AnswerRelevancy(),
                NoiseSensitivity()
            ],
            llm="gpt-4o"
        )
        
        # 综合质量门禁
        assert results["context_precision"] >= 0.80
        assert results["context_recall"] >= 0.75
        assert results["faithfulness"] >= 0.85
        assert results["answer_relevancy"] >= 0.75
        
        # 保存详细报告
        results.save("eval_results/full_evaluation.json")
        
        return results
```

### 3.2 自动测试数据生成

RAGAS 提供了从知识文档自动生成测试集的能力，这大大降低了准备测试数据的成本：

```python
# scripts/generate_testset.py
from ragas.testset import TestsetGenerator
from ragas.testset.synthesizers import default_query_distribution
from langchain.document_loaders import DirectoryLoader

def generate_testset(
    documents_dir: str,
    output_path: str,
    test_size: int = 100
):
    """
    从文档目录生成 RAG 测试数据集
    
    Args:
        documents_dir: 文档目录路径
        output_path: 输出 JSON 文件路径
        test_size: 生成的测试样本数量
    """
    
    # 加载文档
    loader = DirectoryLoader(documents_dir, recursive=True)
    documents = loader.load()
    
    print(f"加载了 {len(documents)} 个文档")
    
    # 创建测试集生成器
    generator = TestsetGenerator(
        generator_llm="gpt-4o",
        critic_llm="gpt-4o-mini"
    )
    
    # 定义问题分布
    query_distribution = default_query_distribution(
        complex_multihop=0.3,      # 复杂多跳问题
        reasoning=0.2,              # 需要推理的问题
        simple=0.5                  # 简单问题
    )
    
    # 生成测试集
    testset = generator.generate_from_documents(
        documents=documents,
        test_size=test_size,
        query_distribution=query_distribution
    )
    
    print(f"生成了 {len(testset)} 个测试样本")
    
    # 导出为 DataFrame 并保存
    df = testset.to_pandas()
    df.to_json(output_path, orient="records", indent=2)
    
    # 输出统计信息
    print("\n测试集统计：")
    print(f"  - 简单问题: {len(df[df['type']=='simple'])}")
    print(f"  - 推理问题: {len(df[df['type']=='reasoning'])}")
    print(f"  - 多跳问题: {len(df[df['type']=='complex_multihop'])}")
    
    return testset

if __name__ == "__main__":
    generate_testset(
        documents_dir="data/knowledge_base/",
        output_path="tests/data/testset.json",
        test_size=100
    )
```

### 3.3 LangSmith 集成测试

```python
# tests/integration/test_llm_chain.py
import pytest
from langchain.smith import RunEvalConfig

@pytest.mark.langsmith
@pytest.mark.dataset("customer-support-queries")
class TestLLMChain:
    """LLM 链集成测试"""
    
    def test_response_quality(self, customer_support_chain):
        """
        测试客户支持链的响应质量
        
        使用 LangSmith 的内置评估器进行评估
        """
        config = RunEvalConfig(
            evaluators=["cot_qa", "critique"],
            reference_key="ground_truth"
        )
        
        results = config.run(
            dataset="customer-support-prod",
            chain=customer_support_chain
        )
        
        assert results.score > 0.9, \
            f"响应质量分数 {results.score:.2f} 低于预期"
        
        return results
    
    def test_response_latency(self, fast_llm_chain):
        """
        测试响应延迟是否满足 SLA
        
        SLA 要求：95% 的请求延迟低于 2 秒
        """
        import time
        import numpy as np
        
        test_queries = [
            "如何退货？",
            "订单状态查询",
            "配送时间",
            "支付方式",
            "优惠券使用"
        ]
        
        latencies = []
        for query in test_queries:
            start = time.time()
            response = fast_llm_chain.invoke(query)
            duration = time.time() - start
            latencies.append(duration)
        
        p95_latency = np.percentile(latencies, 95)
        
        assert p95_latency < 2.0, \
            f"P95 延迟 {p95_latency:.2f}s 超过 SLA 阈值 2s"
        
        return {"latencies": latencies, "p95": p95_latency}
    
    def test_multi_turn_conversation(self, chatbot_chain):
        """
        测试多轮对话的连贯性
        
        对话流测试：检查对话历史是否正确传递
        """
        conversation_history = []
        
        # 第一轮：询问退货政策
        response1 = chatbot_chain.invoke(
            "我想退货，可以吗？"
        )
        conversation_history.append({
            "turn": 1,
            "input": "我想退货，可以吗？",
            "output": response1
        })
        
        # 第二轮：询问退货时间限制
        response2 = chatbot_chain.invoke(
            "退货有时间限制吗？",
            conversation_history=conversation_history
        )
        conversation_history.append({
            "turn": 2,
            "input": "退货有时间限制吗？",
            "output": response2
        })
        
        # 第三轮：询问退货流程
        response3 = chatbot_chain.invoke(
            "具体怎么操作退货？",
            conversation_history=conversation_history
        )
        conversation_history.append({
            "turn": 3,
            "input": "具体怎么操作退货？",
            "output": response3
        })
        
        # 验证对话连贯性
        # 检查第二轮是否引用了第一轮的信息
        assert "30天" in response2 or "七天" in response2 or \
               "时间限制" in response2, \
            "第二轮对话未能正确关联第一轮信息"
        
        # 检查第三轮是否提供了具体操作步骤
        assert "步骤" in response3 or "流程" in response3 or \
               "联系" in response3 or "快递" in response3, \
            "第三轮对话未能提供具体的退货操作"
        
        return conversation_history
```

## 四、提示词版本控制与部署

### 4.1 版本化提示词管理

```yaml
# prompts/system_prompts.yaml
# 提示词版本控制配置
version: "2.1.0"
last_updated: "2025-01-20"
environment: production

prompts:
  customer_support:
    version: "1.3.0"
    template: |
      你是一家{company_name}的客服助手，负责帮助用户解决问题。
      
      ## 工作原则
      1. 保持友好、专业的语气
      2. 优先使用肯定句回答
      3. 遇到不确定的问题，主动说明并建议进一步咨询
      
      ## 回答规范
      - 引用订单号时，使用【订单号】格式
      - 提供具体时间时，标注时区
      - 涉及金额时，标明货币单位
      
      ## 当前用户上下文
      - 用户ID: {user_id}
      - 用户等级: {user_tier}
      
      ## 历史对话摘要
      {conversation_summary}
      
      ## 当前问题
      {user_question}
      
      ## 请回答
    variables:
      - company_name
      - user_id
      - user_tier
      - conversation_summary
      - user_question
    examples:
      - input: "我的订单还没到"
        output: "非常抱歉给您带来不便。请问您的订单号是多少？我帮您查询一下配送状态。"
      - input: "怎么退货"
        output: "您好，退货流程如下：1. 登录账号 2. 进入订单详情 3. 点击'申请退货' 4. 填写退货原因 5. 等待审核"

  code_explanation:
    version: "1.2.0"
    template: |
      你是一个代码解释助手。请用通俗易懂的方式解释以下{language}代码。
      
      ## 代码
      ```{language}
      {code}
      ```
      
      ## 解释要求
      1. 从整体功能开始说明
      2. 逐行解释关键逻辑
      3. 使用类比帮助理解
      4. 指出潜在的问题和改进点
      
      ## 解释
    variables:
      - language
      - code

  rag_answer:
    version: "2.0.0"
    template: |
      基于以下检索到的信息，回答用户的问题。如果信息不足以回答，请明确说明。
      
      ## 检索到的信息
      {context}
      
      ## 用户问题
      {question}
      
      ## 回答要求
      1. 直接基于提供的信息回答，不要添加外部知识
      2. 标明信息来源
      3. 保持简洁，控制在200字以内
      4. 如需列表，使用编号列表格式
      
      ## 回答
    variables:
      - context
      - question
```

### 4.2 提示词验证与测试

```python
# scripts/validate_prompts.py
import yaml
import re
from pathlib import Path

class PromptValidator:
    """提示词验证器"""
    
    def __init__(self, prompts_dir: str):
        self.prompts_dir = Path(prompts_dir)
        self.errors = []
        self.warnings = []
    
    def validate_all(self):
        """验证所有提示词文件"""
        yaml_files = list(self.prompts_dir.glob("**/*.yaml"))
        
        for yaml_file in yaml_files:
            self.validate_file(yaml_file)
        
        return len(self.errors) == 0
    
    def validate_file(self, file_path: Path):
        """验证单个提示词文件"""
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                config = yaml.safe_load(f)
            
            # 检查版本号格式
            if "version" in config:
                if not re.match(r"^\d+\.\d+\.\d+$", str(config["version"])):
                    self.errors.append(f"{file_path}: 版本号格式不正确")
            
            # 检查必要字段
            for prompt_name, prompt_config in config.get("prompts", {}).items():
                self.validate_prompt(prompt_name, prompt_config, file_path)
                
        except yaml.YAMLError as e:
            self.errors.append(f"{file_path}: YAML 解析错误 - {e}")
        except Exception as e:
            self.errors.append(f"{file_path}: 未知错误 - {e}")
    
    def validate_prompt(self, name: str, config: dict, file_path: Path):
        """验证单个提示词配置"""
        # 检查必要字段
        required_fields = ["template", "variables"]
        for field in required_fields:
            if field not in config:
                self.errors.append(
                    f"{file_path}: 提示词 '{name}' 缺少必要字段 '{field}'"
                )
        
        # 检查变量引用是否在 variables 列表中
        template = config.get("template", "")
        defined_vars = config.get("variables", [])
        
        # 提取模板中使用的变量
        used_vars = set(re.findall(r"\{(\w+)\}", template))
        defined_vars_set = set(defined_vars)
        
        # 检查未定义的变量
        undefined = used_vars - defined_vars_set
        if undefined:
            self.errors.append(
                f"{file_path}: 提示词 '{name}' 使用了未定义的变量: {undefined}"
            )
        
        # 检查未使用的变量
        unused = defined_vars_set - used_vars
        if unused:
            self.warnings.append(
                f"{file_path}: 提示词 '{name}' 定义了未使用的变量: {unused}"
            )
    
    def generate_report(self) -> str:
        """生成验证报告"""
        report_lines = [
            "=== 提示词验证报告 ===",
            f"检查文件数: {len(list(self.prompts_dir.glob('**/*.yaml')))}",
            f"错误数: {len(self.errors)}",
            f"警告数: {len(self.warnings)}",
            ""
        ]
        
        if self.errors:
            report_lines.append("错误：")
            for error in self.errors:
                report_lines.append(f"  - {error}")
            report_lines.append("")
        
        if self.warnings:
            report_lines.append("警告：")
            for warning in self.warnings:
                report_lines.append(f"  - {warning}")
        
        return "\n".join(report_lines)


if __name__ == "__main__":
    import sys
    
    validator = PromptValidator("prompts/")
    is_valid = validator.validate_all()
    
    print(validator.generate_report())
    
    if not is_valid:
        print("\n验证失败！")
        sys.exit(1)
    else:
        print("\n验证通过！")
```

### 4.3 提示词 A/B 测试

```python
# tests/eval/test_prompt_ab.py
import pytest
from langchain.smith import a_b_test, RunEvalConfig

@pytest.mark.langsmith
class TestPromptAB:
    """提示词 A/B 测试"""
    
    def test_customer_support_prompt_variants(self):
        """
        测试客服提示词的不同版本
        
        对比不同提示词设计的效果差异
        """
        variants = {
            "v1.0_基础版": """你是客服助手，回答用户问题。""",
            
            "v1.1_加上下文": """你是{company_name}的客服助手。
            用户等级：{user_tier}
            请友好地回答问题。""",
            
            "v1.2_完整版": """你是{company_name}的专业客服助手。
            
            ## 工作原则
            - 保持友好专业
            - 优先使用肯定句
            - 不确定时主动说明
            
            ## 用户信息
            - 等级：{user_tier}
            - 历史：{conversation_summary}
            
            ## 当前问题：{question}
            
            请提供有帮助的回答。"""
        }
        
        # 运行 A/B 测试
        results = a_b_test(
            variants=variants,
            dataset="customer-support-test",
            evaluators=["relevance", "helpfulness", "length"]
        )
        
        # 分析结果
        best_variant = max(results.items(), key=lambda x: x[1].score)
        
        print(f"\n=== A/B 测试结果 ===")
        print(f"最佳版本: {best_variant[0]}")
        print(f"得分: {best_variant[1].score:.3f}")
        
        for name, result in sorted(results.items(), 
                                   key=lambda x: x[1].score, 
                                   reverse=True):
            print(f"  {name}: {result.score:.3f}")
        
        # 确保最佳版本达到最低标准
        assert best_variant[1].score >= 0.8, \
            f"最佳版本得分 {best_variant[1].score:.3f} 未达标准"
        
        return results
```

## 五、模型版本管理与部署

### 5.1 MLflow 模型注册

```python
# training/train_and_register.py
import mlflow
from mlflow.models import infer_signature
from transformers import AutoModelForCausalLM, AutoTokenizer

def train_and_register_model(
    model_name: str,
    training_data_path: str,
    eval_data_path: str
):
    """
    训练模型并注册到 MLflow Model Registry
    """
    
    mlflow.set_tracking_uri("https://mlflow.example.com")
    mlflow.set_experiment("llm-finetuning")
    
    with mlflow.start_run():
        # 1. 记录训练参数
        training_params = {
            "model_id": "meta-llama/Llama-2-7b-chat-hf",
            "learning_rate": 2e-5,
            "batch_size": 4,
            "epochs": 3,
            "warmup_steps": 100
        }
        mlflow.log_params(training_params)
        
        # 2. 加载和训练模型
        tokenizer = AutoTokenizer.from_pretrained(training_params["model_id"])
        model = AutoModelForCausalLM.from_pretrained(
            training_params["model_id"],
            device_map="auto"
        )
        
        # 训练过程（简化）
        # ...
        
        # 3. 评估模型
        eval_results = evaluate_model(model, tokenizer, eval_data_path)
        mlflow.log_metrics(eval_results)
        
        # 4. 记录模型
        signature = infer_signature(
            input_text="测试输入",
            output_text="预期输出"
        )
        
        mlflow.transformers.log_model(
            transformers_model={
                "model": model,
                "tokenizer": tokenizer
            },
            artifact_path="model",
            registered_model_name=model_name,
            signature=signature,
            await_registration_for=300  # 等待 5 分钟
        )
        
        # 5. 添加模型标签
        client = mlflow.tracking.MlflowClient()
        model_version = client.get_latest_versions(
            model_name, stages=["None"]
        )[0]
        
        client.set_model_version_tag(
            name=model_name,
            version=model_version.version,
            key="training_dataset",
            value=training_data_path
        )
        
        return model_version.version


def evaluate_model(model, tokenizer, eval_data_path):
    """评估模型并返回指标"""
    # 简化示例：实际应使用完整评估逻辑
    return {
        "accuracy": 0.92,
        "perplexity": 8.5,
        "response_time_avg": 1.2,
        "toxicity_score": 0.01
    }


if __name__ == "__main__":
    version = train_and_register_model(
        model_name="customer-support-llm",
        training_data_path="data/train.jsonl",
        eval_data_path="data/eval.jsonl"
    )
    print(f"模型已注册，版本号: {version}")
```

### 5.2 模型版本晋升策略

```python
# deployment/model_promotion.py
from mlflow.tracking import MlflowClient

class ModelPromoter:
    """模型版本晋升管理器"""
    
    def __init__(self, tracking_uri: str):
        self.client = MlflowClient(tracking_uri)
    
    def check_quality_gates(self, model_name: str, version: str) -> bool:
        """
        检查模型版本是否满足质量门禁
        
        质量门禁条件：
        - 准确率 >= 0.90
        - P95 延迟 <= 2000ms
        - 毒性分数 <= 0.02
        """
        model_version = self.client.get_model_version(
            model_name, version
        )
        
        metrics = {m.key: m.value for m in model_version.metrics}
        
        gates = {
            "accuracy": metrics.get("accuracy", 0),
            "latency_p95": metrics.get("latency_p95", float("inf")),
            "toxicity": metrics.get("toxicity_score", 1.0)
        }
        
        passed = (
            gates["accuracy"] >= 0.90 and
            gates["latency_p95"] <= 2000 and
            gates["toxicity"] <= 0.02
        )
        
        if not passed:
            print(f"质量门禁检查失败:")
            for gate, value in gates.items():
                print(f"  - {gate}: {value}")
        
        return passed
    
    def promote_to_staging(self, model_name: str, version: str):
        """将模型版本晋升到 Staging 阶段"""
        if not self.check_quality_gates(model_name, version):
            raise ValueError(f"模型 {version} 未通过质量门禁")
        
        # 晋升到 Staging（自动将其他 Staging 版本归档）
        self.client.transition_model_version_stage(
            name=model_name,
            version=version,
            stage="Staging",
            archive_existing_versions=True
        )
        
        print(f"模型 {model_name}:{version} 已晋升到 Staging")
    
    def promote_to_production(self, model_name: str, version: str):
        """将模型版本晋升到生产阶段"""
        # 检查是否已在 Staging
        current_stage = self.client.get_model_version(
            model_name, version
        ).current_stage
        
        if current_stage != "Staging":
            raise ValueError("模型必须先晋升到 Staging 才能进入生产")
        
        # 执行生产就绪检查
        if not self.check_production_readiness(model_name, version):
            raise ValueError("模型未满足生产就绪条件")
        
        # 晋升到生产
        self.client.transition_model_version_stage(
            name=model_name,
            version=version,
            stage="Production",
            archive_existing_versions=True
        )
        
        print(f"模型 {model_name}:{version} 已晋升到生产环境")
    
    def check_production_readiness(self, model_name: str, version: str) -> bool:
        """检查生产就绪度"""
        # 1. 在 Staging 环境运行至少 24 小时
        staging_metrics = self.client.get_run(
            self.client.get_model_version(model_name, version).run_id
        ).data.metrics
        
        uptime_hours = staging_metrics.get("uptime_hours", 0)
        if uptime_hours < 24:
            print(f"Staging 运行时间不足: {uptime_hours} 小时")
            return False
        
        # 2. Staging 环境无错误
        error_rate = staging_metrics.get("error_rate", 1.0)
        if error_rate > 0.01:
            print(f"Staging 错误率过高: {error_rate:.2%}")
            return False
        
        # 3. 用户反馈评分达标
        avg_rating = staging_metrics.get("user_rating_avg", 0)
        if avg_rating < 4.0:
            print(f"用户评分不足: {avg_rating:.1f}/5")
            return False
        
        return True
    
    def rollback(self, model_name: str, target_version: str = None):
        """
        回滚到指定版本或上一个稳定版本
        
        Args:
            model_name: 模型名称
            target_version: 目标版本号，如果为 None 则回滚到上一个生产版本
        """
        if target_version is None:
            # 获取上一个生产版本
            versions = self.client.get_latest_versions(
                model_name, stages=["Production"]
            )
            if len(versions) > 1:
                # 当前生产版本归档，使用上一个
                current = versions[0]
                previous = versions[1] if len(versions) > 1 else None
                target_version = previous.version if previous else None
        
        if target_version:
            self.client.transition_model_version_stage(
                name=model_name,
                version=target_version,
                stage="Production",
                archive_existing_versions=True
            )
            print(f"已回滚到模型 {model_name}:{target_version}")
        else:
            print("没有可回滚的版本")


# 使用示例
if __name__ == "__main__":
    promoter = ModelPromoter("https://mlflow.example.com")
    
    # 检查质量门禁
    if promoter.check_quality_gates("customer-support-llm", "3"):
        # 晋升到 Staging
        promoter.promote_to_staging("customer-support-llm", "3")
        
        # 24 小时后检查生产就绪度
        # promoter.promote_to_production("customer-support-llm", "3")
```

### 5.3 金丝雀部署

```python
# deployment/canary_deployment.py
import time
import random
from dataclasses import dataclass
from typing import Dict, List, Callable

@dataclass
class DeploymentConfig:
    """部署配置"""
    model_name: str
    new_version: str
    stages: List[tuple]  # (阶段名称, 流量百分比)
    check_interval: int = 300  # 检查间隔（秒）
    min_success_rate: float = 0.95

class CanaryDeployer:
    """金丝雀部署器"""
    
    def __init__(self, config: DeploymentConfig):
        self.config = config
        self.current_stage = 0
        self.metrics_history = []
    
    def deploy(self) -> bool:
        """
        执行金丝雀部署
        
        Returns:
            bool: 部署是否成功
        """
        print(f"开始金丝雀部署: {self.config.model_name}")
        print(f"新版本: {self.config.new_version}")
        
        for stage_name, traffic_percent in self.config.stages:
            print(f"\n=== 阶段: {stage_name} ({traffic_percent*100:.0f}% 流量) ===")
            
            # 执行部署
            success = self._execute_stage(stage_name, traffic_percent)
            
            if not success:
                print(f"\n⚠️  {stage_name} 阶段失败，执行回滚")
                self._rollback()
                return False
            
            # 监控阶段
            success = self._monitor_stage(stage_name)
            
            if not success:
                print(f"\n⚠️  {stage_name} 阶段监控未通过，执行回滚")
                self._rollback()
                return False
            
            self.current_stage += 1
        
        print(f"\n✅ 部署完成: {self.config.new_version}")
        return True
    
    def _execute_stage(self, stage_name: str, traffic_percent: float) -> bool:
        """执行部署阶段"""
        try:
            # 1. 部署新版本
            deploy_to_endpoint(
                self.config.model_name,
                self.config.new_version,
                traffic_percent
            )
            
            # 2. 等待服务启动
            time.sleep(30)
            
            # 3. 健康检查
            return health_check(f"endpoint/{stage_name}")
            
        except Exception as e:
            print(f"部署阶段失败: {e}")
            return False
    
    def _monitor_stage(self, stage_name: str) -> bool:
        """监控部署阶段"""
        start_time = time.time()
        
        while time.time() - start_time < self.config.check_interval:
            # 收集指标
            metrics = collect_metrics(
                self.config.model_name,
                self.config.new_version
            )
            
            self.metrics_history.append(metrics)
            
            # 检查关键指标
            if self._check_metrics(metrics):
                print(f"  指标正常: 成功率={metrics.success_rate:.2%}, "
                      f"P95延迟={metrics.p95_latency:.0f}ms")
                return True
            
            print(f"  监控中: 成功率={metrics.success_rate:.2%}, "
                  f"P95延迟={metrics.p95_latency:.0f}ms")
            
            time.sleep(30)
        
        print(f"  监控超时")
        return False
    
    def _check_metrics(self, metrics) -> bool:
        """检查指标是否满足要求"""
        return (
            metrics.success_rate >= self.config.min_success_rate and
            metrics.p95_latency < 3000 and
            metrics.error_rate < 0.02
        )
    
    def _rollback(self):
        """执行回滚"""
        print("执行回滚到上一稳定版本...")
        
        # 获取上一版本
        previous_version = get_previous_version(
            self.config.model_name
        )
        
        if previous_version:
            deploy_to_endpoint(
                self.config.model_name,
                previous_version,
                traffic_percent=1.0  # 100% 流量
            )
            print(f"已回滚到版本: {previous_version}")
        else:
            print("无法回滚：没有可用的历史版本")
    
    def get_deployment_report(self) -> Dict:
        """生成部署报告"""
        return {
            "model": self.config.model_name,
            "new_version": self.config.new_version,
            "stages_completed": self.current_stage,
            "total_stages": len(self.config.stages),
            "metrics_history": self.metrics_history,
            "status": "success" if self.current_stage == len(self.config.stages) else "failed"
        }


# 使用示例
if __name__ == "__main__":
    config = DeploymentConfig(
        model_name="customer-support-llm",
        new_version="v2.1.0",
        stages=[
            ("canary", 0.05),      # 5% 流量，30 分钟
            ("staging", 0.30),     # 30% 流量，1 小时
            ("production", 1.0)    # 100% 流量
        ],
        check_interval=600
    )
    
    deployer = CanaryDeployer(config)
    success = deployer.deploy()
    
    report = deployer.get_deployment_report()
    print(f"\n部署报告: {report}")
```

## 六、生产环境监控

### 6.1 LangSmith 监控配置

```python
# monitoring/langsmith_tracing.py
from langchain.smith import LangSmith, RunEvalConfig
from langchain.callbacks.base import BaseCallbackHandler
from langchain.schema import AgentAction, AgentFinish
import structlog

logger = structlog.get_logger()

class LangSmithMonitoring:
    """LangSmith 监控处理器"""
    
    def __init__(self, project_name: str, api_key: str):
        self.project_name = project_name
        self.langsmith = LangSmith(api_key=api_key)
        self.run_count = 0
        self.error_count = 0
        self.total_tokens = 0
        self.total_cost = 0
    
    def create_callback_handler(self):
        """创建回调处理器用于自动追踪"""
        return LangSmithCallbackHandler(
            project_name=self.project_name,
            on_run_start=self._handle_run_start,
            on_run_end=self._handle_run_end
        )
    
    def _handle_run_start(self, run_id: str, inputs: dict):
        """处理运行开始"""
        logger.info("run_started", run_id=run_id)
    
    def _handle_run_end(self, run_id: str, outputs: dict, duration: float):
        """处理运行结束"""
        self.run_count += 1
        
        # 计算成本（示例）
        tokens = outputs.get("total_tokens", 0)
        self.total_tokens += tokens
        self.total_cost += tokens * 0.00001  # 假设 $0.01/1K tokens
        
        logger.info(
            "run_completed",
            run_id=run_id,
            duration=duration,
            tokens=tokens,
            cost=self.total_cost
        )
    
    def get_metrics(self) -> dict:
        """获取监控指标"""
        return {
            "total_runs": self.run_count,
            "error_count": self.error_count,
            "error_rate": self.error_count / max(1, self.run_count),
            "total_tokens": self.total_tokens,
            "estimated_cost": self.total_cost
        }
    
    def check_health(self) -> bool:
        """健康检查"""
        metrics = self.get_metrics()
        
        # 错误率检查
        if metrics["error_rate"] > 0.05:
            logger.warning("high_error_rate", error_rate=metrics["error_rate"])
            return False
        
        return True


class LangSmithCallbackHandler(BaseCallbackHandler):
    """LangSmith 回调处理器"""
    
    def __init__(self, project_name: str, 
                 on_run_start=None, on_run_end=None):
        self.project_name = project_name
        self.on_run_start = on_run_start
        self.on_run_end = on_run_end
    
    def on_llm_start(
        self, serialized, prompts, **kwargs
    ):
        """LLM 调用开始"""
        pass
    
    def on_llm_end(self, response, **kwargs):
        """LLM 调用结束"""
        pass
    
    def on_retriever_start(self, query, **kwargs):
        """检索器调用开始"""
        pass
    
    def on_retriever_end(self, documents, **kwargs):
        """检索器调用结束"""
        pass
    
    def on_chain_start(self, inputs, **kwargs):
        """链调用开始"""
        pass
    
    def on_chain_end(self, outputs, **kwargs):
        """链调用结束"""
        pass


def setup_monitoring(app_name: str) -> LangSmithMonitoring:
    """设置监控"""
    import os
    
    api_key = os.getenv("LANGCHAIN_API_KEY")
    if not api_key:
        raise ValueError("LANGCHAIN_API_KEY 未设置")
    
    monitoring = LangSmithMonitoring(
        project_name=app_name,
        api_key=api_key
    )
    
    return monitoring
```

### 6.2 实时告警系统

```python
# monitoring/alerts.py
import structlog
from dataclasses import dataclass
from typing import Callable, Optional
from enum import Enum

logger = structlog.get_logger()

class AlertLevel(Enum):
    """告警级别"""
    INFO = "info"
    WARNING = "warning"
    ERROR = "error"
    CRITICAL = "critical"

@dataclass
class Alert:
    """告警配置"""
    name: str
    metric: str
    condition: Callable[[float], bool]
    threshold: float
    level: AlertLevel
    message: str
    cooldown_seconds: int = 300  # 冷却时间（避免重复告警）

class AlertManager:
    """告警管理器"""
    
    def __init__(self):
        self.alerts: list[Alert] = []
        self.alert_history: list[dict] = []
        self.last_alert_time: dict[str, float] = {}
    
    def register_alert(self, alert: Alert):
        """注册告警规则"""
        self.alerts.append(alert)
        logger.info("alert_registered", alert=alert.name)
    
    def check_metrics(self, metrics: dict) -> list[dict]:
        """
        检查指标是否触发告警
        
        Returns:
            list: 触发的告警列表
        """
        triggered = []
        
        for alert in self.alerts:
            # 检查冷却时间
            if alert.name in self.last_alert_time:
                elapsed = time.time() - self.last_alert_time[alert.name]
                if elapsed < alert.cooldown_seconds:
                    continue
            
            # 获取指标值
            if alert.metric not in metrics:
                continue
            
            value = metrics[alert.metric]
            
            # 检查条件
            if alert.condition(value):
                triggered_alert = {
                    "name": alert.name,
                    "level": alert.level.value,
                    "message": alert.message.format(value=value, threshold=alert.threshold),
                    "metric": alert.metric,
                    "value": value,
                    "threshold": alert.threshold,
                    "timestamp": time.time()
                }
                
                triggered.append(triggered_alert)
                self.last_alert_time[alert.name] = time.time()
                
                # 发送告警
                self._send_alert(triggered_alert)
        
        self.alert_history.extend(triggered)
        return triggered
    
    def _send_alert(self, alert: dict):
        """发送告警通知"""
        level = alert["level"]
        
        if level == "critical":
            logger.critical("alert_triggered", **alert)
            send_pagerduty_alert(alert)
        elif level == "error":
            logger.error("alert_triggered", **alert)
            send_slack_alert(alert)
        elif level == "warning":
            logger.warning("alert_triggered", **alert)
            send_slack_alert(alert)
        else:
            logger.info("alert_triggered", **alert)


# 预定义告警规则
def create_default_alerts() -> AlertManager:
    """创建默认告警规则"""
    manager = AlertManager()
    
    # 高错误率告警
    manager.register_alert(Alert(
        name="high_error_rate",
        metric="error_rate",
        condition=lambda x: x > 0.05,
        threshold=0.05,
        level=AlertLevel.ERROR,
        message="错误率过高: {value:.2%}（阈值: {threshold:.2%}）"
    ))
    
    # 高延迟告警
    manager.register_alert(Alert(
        name="high_latency",
        metric="p95_latency",
        condition=lambda x: x > 3000,
        threshold=3000,
        level=AlertLevel.WARNING,
        message="P95 延迟过高: {value:.0f}ms（阈值: {threshold:.0f}ms）"
    ))
    
    # 极高延迟告警
    manager.register_alert(Alert(
        name="critical_latency",
        metric="p95_latency",
        condition=lambda x: x > 5000,
        threshold=5000,
        level=AlertLevel.ERROR,
        message="P95 延迟严重超标: {value:.0f}ms（阈值: {threshold:.0f}ms）"
    ))
    
    # 高成本告警
    manager.register_alert(Alert(
        name="high_cost",
        metric="hourly_cost",
        condition=lambda x: x > 100,
        threshold=100,
        level=AlertLevel.WARNING,
        message="小时成本过高: ${value:.2f}（阈值: ${threshold:.2f}）"
    ))
    
    # 检索质量下降告警
    manager.register_alert(Alert(
        name="low_retrieval_quality",
        metric="context_precision",
        condition=lambda x: x < 0.75,
        threshold=0.75,
        level=AlertLevel.WARNING,
        message="检索精度下降: {value:.2f}（阈值: {threshold:.2f}）"
    ))
    
    return manager


# 告警发送函数
def send_slack_alert(alert: dict):
    """发送 Slack 告警"""
    import os
    import requests
    
    webhook_url = os.getenv("SLACK_WEBHOOK_URL")
    if not webhook_url:
        return
    
    payload = {
        "text": f"⚠️ AI 应用告警: {alert['message']}",
        "attachments": [{
            "color": "warning",
            "fields": [
                {"title": "告警名称", "value": alert["name"]},
                {"title": "级别", "value": alert["level"]},
                {"title": "当前值", "value": str(alert["value"])},
                {"title": "阈值", "value": str(alert["threshold"])}
            ]
        }]
    }
    
    requests.post(webhook_url, json=payload, timeout=10)


def send_pagerduty_alert(alert: dict):
    """发送 PagerDuty 告警"""
    import os
    import requests
    
    routing_key = os.getenv("PAGERDUTY_ROUTING_KEY")
    if not routing_key:
        return
    
    payload = {
        "routing_key": routing_key,
        "event_action": "trigger",
        "dedup_key": alert["name"],
        "payload": {
            "summary": f"AI 应用告警: {alert['message']}",
            "severity": "error",
            "source": "ai-cicd-pipeline"
        }
    }
    
    requests.post(
        "https://events.pagerduty.com/v2/enqueue",
        json=payload,
        timeout=10
    )


# 监控任务
def monitoring_task():
    """定期监控任务"""
    import time
    
    alert_manager = create_default_alerts()
    
    while True:
        try:
            # 收集指标
            metrics = collect_current_metrics()
            
            # 检查告警
            triggered = alert_manager.check_metrics(metrics)
            
            if triggered:
                logger.info("alerts_triggered", count=len(triggered))
            
        except Exception as e:
            logger.error("monitoring_error", error=str(e))
        
        time.sleep(60)  # 每分钟检查一次
```

### 6.3 成本追踪

```python
# monitoring/cost_tracking.py
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Dict, List
import structlog

logger = structlog.get_logger()

@dataclass
class CostRecord:
    """成本记录"""
    timestamp: datetime
    service: str
    operation: str
    tokens: int
    cost: float
    model: str


class CostTracker:
    """成本追踪器"""
    
    def __init__(self):
        self.records: List[CostRecord] = []
        self.daily_budget = 100.0  # 每日预算
        self.monthly_budget = 2000.0  # 每月预算
    
    def record_usage(
        self,
        service: str,
        operation: str,
        tokens: int,
        cost: float,
        model: str
    ):
        """记录使用情况"""
        record = CostRecord(
            timestamp=datetime.now(),
            service=service,
            operation=operation,
            tokens=tokens,
            cost=cost,
            model=model
        )
        
        self.records.append(record)
        
        # 检查预算
        self._check_budget()
    
    def _check_budget(self):
        """检查预算使用情况"""
        today = datetime.now().date()
        today_records = [
            r for r in self.records 
            if r.timestamp.date() == today
        ]
        
        today_cost = sum(r.cost for r in today_records)
        
        if today_cost > self.daily_budget:
            logger.warning(
                "daily_budget_exceeded",
                cost=today_cost,
                budget=self.daily_budget
            )
        
        # 月度预算
        month_start = today.replace(day=1)
        month_records = [
            r for r in self.records 
            if r.timestamp >= month_start
        ]
        
        month_cost = sum(r.cost for r in month_records)
        
        if month_cost > self.monthly_budget:
            logger.error(
                "monthly_budget_exceeded",
                cost=month_cost,
                budget=self.monthly_budget
            )
    
    def get_cost_report(self, days: int = 7) -> Dict:
        """生成成本报告"""
        start_date = datetime.now() - timedelta(days=days)
        
        period_records = [
            r for r in self.records 
            if r.timestamp >= start_date
        ]
        
        # 按服务分组
        by_service = {}
        for r in period_records:
            if r.service not in by_service:
                by_service[r.service] = {"tokens": 0, "cost": 0.0}
            by_service[r.service]["tokens"] += r.tokens
            by_service[r.service]["cost"] += r.cost
        
        # 按模型分组
        by_model = {}
        for r in period_records:
            if r.model not in by_model:
                by_model[r.model] = {"tokens": 0, "cost": 0.0}
            by_model[r.model]["tokens"] += r.tokens
            by_model[r.model]["cost"] += r.cost
        
        return {
            "period_days": days,
            "total_cost": sum(r.cost for r in period_records),
            "total_tokens": sum(r.tokens for r in period_records),
            "by_service": by_service,
            "by_model": by_model,
            "daily_average": sum(r.cost for r in period_records) / days
        }
    
    def export_for_billing(self) -> str:
        """导出计费数据（用于成本分摊）"""
        import csv
        from io import StringIO
        
        output = StringIO()
        writer = csv.writer(output)
        
        writer.writerow([
            "timestamp", "service", "operation", 
            "tokens", "cost", "model"
        ])
        
        for r in self.records:
            writer.writerow([
                r.timestamp.isoformat(),
                r.service,
                r.operation,
                r.tokens,
                r.cost,
                r.model
            ])
        
        return output.getvalue()


# 使用示例
if __name__ == "__main__":
    tracker = CostTracker()
    
    # 记录使用
    tracker.record_usage(
        service="openai",
        operation="chat_completion",
        tokens=1500,
        cost=0.0225,  # GPT-4o: $0.015/1K input + $0.06/1K output
        model="gpt-4o"
    )
    
    # 获取报告
    report = tracker.get_cost_report(7)
    print(f"周成本报告: {report}")
```

## 七、质量门禁系统

```python
# tests/quality_gates.py
"""
质量门禁系统

在 CI/CD 流水线中嵌入质量门禁，确保只有满足质量标准的代码才能合并和部署。
"""

import json
from dataclasses import dataclass
from typing import Dict, Optional, List
from pathlib import Path
import structlog

logger = structlog.get_logger()

@dataclass
class QualityGate:
    """质量门禁配置"""
    name: str
    metric: str
    minimum: float
    maximum: Optional[float] = None
    description: str = ""


class QualityGateChecker:
    """质量门禁检查器"""
    
    def __init__(self, gates: List[QualityGate]):
        self.gates = gates
        self.results: List[dict] = []
    
    def check(self, metrics: Dict[str, float]) -> bool:
        """
        检查指标是否满足所有质量门禁
        
        Args:
            metrics: 指标名称到值的映射
            
        Returns:
            bool: 所有门禁是否通过
        """
        all_passed = True
        
        for gate in self.gates:
            if gate.metric not in metrics:
                logger.warning(
                    "metric_not_found",
                    metric=gate.metric,
                    gate=gate.name
                )
                continue
            
            value = metrics[gate.metric]
            passed = self._check_gate(gate, value)
            
            result = {
                "gate": gate.name,
                "metric": gate.metric,
                "value": value,
                "threshold_min": gate.minimum,
                "threshold_max": gate.maximum,
                "passed": passed,
                "description": gate.description
            }
            
            self.results.append(result)
            
            if not passed:
                all_passed = False
                logger.error(
                    "quality_gate_failed",
                    gate=gate.name,
                    value=value,
                    minimum=gate.minimum,
                    maximum=gate.maximum
                )
            else:
                logger.info(
                    "quality_gate_passed",
                    gate=gate.name,
                    value=value
                )
        
        return all_passed
    
    def _check_gate(self, gate: QualityGate, value: float) -> bool:
        """检查单个门禁"""
        if value < gate.minimum:
            return False
        
        if gate.maximum is not None and value > gate.maximum:
            return False
        
        return True
    
    def generate_report(self, output_path: Optional[str] = None) -> Dict:
        """生成检查报告"""
        report = {
            "timestamp": datetime.now().isoformat(),
            "total_gates": len(self.gates),
            "passed_gates": sum(1 for r in self.results if r["passed"]),
            "failed_gates": sum(1 for r in self.results if not r["passed"]),
            "overall_passed": all(r["passed"] for r in self.results),
            "results": self.results
        }
        
        if output_path:
            with open(output_path, "w") as f:
                json.dump(report, f, indent=2, ensure_ascii=False)
        
        return report


def create_production_gates() -> QualityGateChecker:
    """创建生产环境质量门禁"""
    gates = [
        # 检索质量门禁
        QualityGate(
            name="context_precision",
            metric="context_precision",
            minimum=0.80,
            description="检索精度 >= 80%"
        ),
        QualityGate(
            name="context_recall",
            metric="context_recall",
            minimum=0.75,
            description="检索召回率 >= 75%"
        ),
        
        # 生成质量门禁
        QualityGate(
            name="faithfulness",
            metric="faithfulness",
            minimum=0.85,
            description="忠实度 >= 85%"
        ),
        QualityGate(
            name="answer_relevancy",
            metric="answer_relevancy",
            minimum=0.75,
            description="回答相关性 >= 75%"
        ),
        
        # 性能门禁
        QualityGate(
            name="p95_latency",
            metric="p95_latency",
            minimum=0,
            maximum=3000,
            description="P95 延迟 <= 3000ms"
        ),
        
        # 稳定性门禁
        QualityGate(
            name="error_rate",
            metric="error_rate",
            minimum=0,
            maximum=0.02,
            description="错误率 <= 2%"
        ),
        
        # 一致性门禁
        QualityGate(
            name="response_consistency",
            metric="response_consistency",
            minimum=0.90,
            description="响应一致性 >= 90%"
        )
    ]
    
    return QualityGateChecker(gates)


# CI 集成示例
if __name__ == "__main__":
    import sys
    import json
    
    # 从评估结果加载指标
    with open("eval_results/metrics.json", "r") as f:
        metrics = json.load(f)
    
    # 创建门禁检查器
    checker = create_production_gates()
    
    # 执行检查
    passed = checker.check(metrics)
    
    # 生成报告
    report = checker.generate_report("eval_results/quality_gates.json")
    
    print(f"\n=== 质量门禁检查报告 ===")
    print(f"总门禁数: {report['total_gates']}")
    print(f"通过: {report['passed_gates']}")
    print(f"失败: {report['failed_gates']}")
    print(f"总体结果: {'✅ 通过' if report['overall_passed'] else '❌ 失败'}")
    
    # 返回退出码
    sys.exit(0 if passed else 1)
```

## 八、总结与最佳实践

### 8.1 核心工具汇总

| 工具 | 用途 | 适用场景 |
|------|------|----------|
| **Ragas** | RAG 管道评估 | 检索和生成指标、测试集生成 |
| **LangSmith** | LLM 可观测性和部署 | 追踪、评估、提示词管理 |
| **MLflow** | 模型生命周期管理 | 实验追踪、模型注册、部署 |
| **GitHub Actions** | CI/CD 自动化 | 工作流编排、质量门禁 |
| **Pytest** | 测试框架 | 单元测试、集成测试、评估 |

### 8.2 最佳实践清单

**自动化评估方面**：
- ✅ 在每次 PR 时自动运行评估
- ✅ 设置明确的质量门禁阈值
- ✅ 使用 RAGAS 生成贴近生产的测试集
- ✅ 追踪评估指标的趋势变化

**版本控制方面**：
- ✅ 将提示词纳入 Git 版本控制
- ✅ 为每次模型更新创建版本标签
- ✅ 记录训练数据集和参数
- ✅ 保留历史版本的回滚能力

**部署策略方面**：
- ✅ 使用金丝雀部署逐步放量
- ✅ 部署后持续监控关键指标
- ✅ 设置自动回滚触发条件
- ✅ 分离 Staging 和 Production 环境

**成本控制方面**：
- ✅ 设置每日和每月预算告警
- ✅ 追踪各模型和服务的成本分布
- ✅ 优化提示词减少 token 消耗
- ✅ 考虑使用更经济的模型处理简单请求

**监控告警方面**：
- ✅ 监控延迟、错误率、成本等核心指标
- ✅ 设置分级告警（Warning/Error/Critical）
- ✅ 配置 Slack 和 PagerDuty 集成
- ✅ 建立 24 小时值班响应机制

构建完善的 AI 应用 CI/CD 流水线需要持续投入，但它带来的质量保障和效率提升是显著的。建议从简单开始，逐步增加评估覆盖率和自动化程度。

## 参考资源

- [RAGAS 官方文档](https://docs.ragas.io)
- [LangSmith 文档](https://docs.langchain.com/langsmith)
- [MLflow 文档](https://mlflow.org/docs/latest)
- [GitHub Actions 文档](https://docs.github.com/en/actions)
- [LangChain Testing 指南](https://python.langchain.com/docs/guides/evaluation)
