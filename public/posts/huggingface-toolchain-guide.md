# Hugging Face 工具链高频操作指南：Datasets/Transformers/PEFT/Accelerate/TRL 一网打尽

## 目标与范围

本文面向工程实践，提供 Hugging Face 生态常用库的“可复制清单”，覆盖：数据集管理、模型加载与推理、分布式训练、参数高效微调、偏好对齐与评测、推送到 Hub 及仓库协作。

## 账号与凭据

```bash
huggingface-cli login
# 粘贴你的 Access Token（建议只勾选需要的最小权限）
```

## Datasets：数据管理与处理

```python
from datasets import load_dataset, DatasetDict

# 加载公开数据
ds = load_dataset("imdb")
print(ds["train"][0])

# 加载本地 JSONL
custom = load_dataset("json", data_files={"train": "train.jsonl", "eval": "eval.jsonl"})

# 预处理（map/过滤/打乱/切分）
def preprocess(ex):
    ex["text_len"] = len(ex["text"])
    return ex
custom = custom.map(preprocess)
custom = DatasetDict({
    "train": custom["train"].shuffle(seed=42),
    "eval": custom["eval"]
})
```

推送到 Hub：

```python
custom.push_to_hub("your-org/your-dataset-name", private=True)
```

## Transformers：模型加载与推理

```python
from transformers import AutoTokenizer, AutoModelForCausalLM, pipeline
model_id = "Qwen/Qwen2.5-7B-Instruct"
tokenizer = AutoTokenizer.from_pretrained(model_id, use_fast=True)
model = AutoModelForCausalLM.from_pretrained(model_id, device_map="auto", torch_dtype="auto")

gen = pipeline("text-generation", model=model, tokenizer=tokenizer, device_map="auto")
print(gen("用一句话描述 Transformer 的核心思想：", max_new_tokens=64)[0]["generated_text"])
```

多任务 Pipeline：

```python
from transformers import pipeline
cls = pipeline("text-classification", model="uer/roberta-base-finetuned-chinanews-chinese")
qa = pipeline("question-answering", model="deepset/roberta-base-squad2")
```

## Accelerate：分布式与多卡启动

```bash
accelerate config  # 交互式配置多卡/混精度/DeepSpeed 等
accelerate launch train.py  # 启动训练脚本
```

典型训练脚手架（片段）：

```python
# train.py
from accelerate import Accelerator
from torch.utils.data import DataLoader
from transformers import AdamW, get_cosine_schedule_with_warmup

accelerator = Accelerator(mixed_precision="bf16")
model, optimizer, train_loader = ...
model, optimizer, train_loader = accelerator.prepare(model, optimizer, train_loader)

for step, batch in enumerate(train_loader):
    outputs = model(**batch)
    loss = outputs.loss
    accelerator.backward(loss)
    optimizer.step()
    optimizer.zero_grad()
```

## PEFT：参数高效微调（LoRA/QLoRA）

```python
from peft import LoraConfig, get_peft_model, TaskType
from transformers import AutoModelForCausalLM

base = AutoModelForCausalLM.from_pretrained(model_id, device_map="auto", torch_dtype="auto")
lora_cfg = LoraConfig(task_type=TaskType.CAUSAL_LM, r=16, lora_alpha=32, lora_dropout=0.05,
                      target_modules=["q_proj","k_proj","v_proj","o_proj"])
model = get_peft_model(base, lora_cfg)
model.save_pretrained("./adapter")
```

## TRL：偏好对齐（SFT/DPO/ORPO/PPO）

```python
from trl import SFTTrainer
from transformers import TrainingArguments, AutoTokenizer, AutoModelForCausalLM

tokenizer = AutoTokenizer.from_pretrained(model_id)
model = AutoModelForCausalLM.from_pretrained(model_id)
args = TrainingArguments(output_dir="./sft-out", per_device_train_batch_size=2, bf16=True, num_train_epochs=2)

trainer = SFTTrainer(
    model=model,
    train_dataset=custom["train"],
    dataset_text_field="text",  # 指定数据字段
    args=args,
    tokenizer=tokenizer
)
trainer.train()
```

> 进一步可以用 `DPOTrainer` 做偏好优化；`PPOTrainer` 做强化学习式对齐（需奖励模型）。

## 评测与导出

```python
from evaluate import load
rouge = load("rouge")
results = rouge.compute(predictions=["你好世界"], references=["你好世界"])
print(results)
```

导出权重到 Hub：

```python
from huggingface_hub import create_repo
from transformers import AutoModelForCausalLM

create_repo("your-org/qwen-sft-lora", private=True, exist_ok=True)
model.push_to_hub("your-org/qwen-sft-lora")
tokenizer.push_to_hub("your-org/qwen-sft-lora")
```

## 推理加速与落地

- `bitsandbytes` 8/4 bit 量化、`vLLM`、`TensorRT-LLM`、`torch.compile`、KV Cache、静态图
- 批处理、请求限流与重试、观测与日志（token 用量/耗时/错误）
- Server：`text-generation-inference`、`vllm serve`、`TGI` + `HF Inference Endpoints`

## 常见问题

- Tokenizer 不匹配：确保 `model_id` 与 `tokenizer` 一致；中文模型优先中文友好的分词器。
- 多卡 OOM：降低 `per_device_train_batch_size`，增大 `gradient_accumulation_steps`，或使用 QLoRA。
- Hub 权限：组织仓库需要组织权限；机密模型设为 `private`。

## 最佳实践清单

- 统一数据格式（instruction/input/output），便于 SFT 与评测复用
- 优先采用 PEFT/QLoRA，成本可控；多适配器分领域管理
- 使用 Accelerate/DeepSpeed 管理多卡；日志与监控前置
- 模型与数据集均推送至 Hub，保证可复现与协作

---

按本文清单配置，你可以在 1~2 天内完成一条可复用、可协作的训练到部署流水线。


