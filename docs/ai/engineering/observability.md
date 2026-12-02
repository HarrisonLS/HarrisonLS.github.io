# 可观测性与成本

上线只是开始。AI 应用的生产事故形态和传统服务不同：**没有报错、没有崩溃，但答案悄悄变差、账单悄悄爆炸**——模型侧静默升级、prompt 增长、用户 prompt 攻击都能造成。本章解决「看得见」和「花得起」两个问题。

## 三层观测

### 请求级 tracing

每个请求记录一条 trace，贯穿[工具调用](/ai/engineering/tool-calling)和 [Agent](/ai/engineering/agent) 的每一步：

```ts
interface LlmTrace {
  traceId: string; // 贯穿多步调用，串联一次用户请求
  step: number;
  model: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  ttftMs?: number; // 流式首 token
  toolCalls?: { name: string; ok: boolean; durationMs: number }[];
  costUsd: number; // 按模型单价折算
}
```

`traceId` 是排障的生命线：用户反馈「刚才答错了」，能按 id 找到完整输入输出与中间步骤，而不是在日志海里捞。

### 聚合指标

分钟级看板盯五个数：QPS、P50/P95 延迟、**TTFT**（用户感知）、成本/请求、错误率（含结构化输出兜底率、工具校验失败率——前几章的打点在此汇成趋势线）。**按模型 × 功能路由分维度**，成本异常时才能定位到具体功能。

### 内容抽样

指标看不到答案质量：抽 1~5% 真实对话，用 [LLM as judge](/ai/engineering/evals) 跑忠实度/相关性巡检，相当于生产环境的持续评估。模型厂商静默更新导致的退化，往往先在这里露头。

## 成本优化四板斧

按投入产出排序：

### 1. 模型路由

同一产品里 80% 的请求是简单任务（格式化、分类、短问答），用便宜模型；难的 20% 升级贵模型。路由判据可用规则（输入长度、功能开关）或轻量分类模型。**不要全量用旗舰模型**——那是用劳斯莱斯跑网约车。

### 2. 缓存

- **精确缓存**：相同输入（含 prompt、参数）直接复用结果，对幂等任务（翻译固定文案、总结固定文档）收益巨大；
- **语义缓存**：相似问题命中缓存——**谨慎**，相似不等于等价，「检查订单 123 的状态」和「检查订单 124 的状态」语义距离极近但答案不同。只对真正等价的类别开（FAQ 类）。

### 3. 提示词瘦身

system prompt 是**每请求重复计费**的固定成本。两年没清理的 prompt 里常有：废弃指令、重复约束、历史遗留示例。季度审计一次，删除对[评估](/ai/engineering/evals)指标无影响的段落——每省 500 token，按 QPS 折算是月级的真金白银。

### 4. 输出控制

`max_tokens` 收紧到任务实际需要；要求模型「先结论后展开」并截断；列表类输出限制条数。长输出既是延迟也是成本。

## 降级链路

可用性设计：**主模型超时 → 备用模型 → 静态兜底**，三层各自限时：

```ts
async function answerWithFallback(input: string): Promise<string> {
  const chain: { model: string; timeoutMs: number; run: () => Promise<string> }[] = [
    { model: "primary", timeoutMs: 15_000, run: () => callPrimary(input) },
    { model: "backup", timeoutMs: 10_000, run: () => callBackup(input) },
  ];

  for (const link of chain) {
    try {
      return await withTimeout(link.run(), link.timeoutMs);
    } catch {
      mark(link.model, "degraded"); // 打点，降级不是免费事件
    }
  }
  return "服务暂时不可用，请稍后重试。"; // 静态兜底：永远要有最后一层
}
```

降级触发必须告警——它不报错，但用户拿到的答案质量变差了，沉默的降级是最难排查的线上事故。

## 工具选型一句话

tracing 骨架用 **OpenTelemetry**（模型调用只是另一种 span）；LLM 专用面板（请求回放、prompt 版本对比、成本分摊）可自建或选 LangSmith / Langfuse 类开源自托管方案——数据含用户对话，**选型时把数据边界当第一约束**。

::: tip 实践清单
① traceId 贯穿多步调用；② 五指标 × 模型 × 功能维度的看板；③ 1~5% 内容抽样巡检；④ 路由分级 + 精确缓存（语义缓存慎用）；⑤ 季度 prompt 瘦身；⑥ 三层降级 + 降级告警；⑦ 成本按功能归因，按周看趋势。
:::
