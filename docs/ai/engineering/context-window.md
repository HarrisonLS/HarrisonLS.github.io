# 上下文窗口管理

上下文不是「越大越好往里塞」，而是一份**预算有限的地皮**：每轮对话都在为「模型此刻能看见什么」做取舍。管理不好预算的表现很典型——聊到第二轮开始忘事、长文档问答只答一半、成本随对话轮数线性膨胀。

## 上下文的组成与预算分配

一次请求的上下文由五块组成，先分预算再组装：

| 组成 | 典型占比 | 说明 |
| --- | --- | --- |
| system prompt | 固定 | 角色与规则，常驻头部 |
| few-shot 示例 | 固定 | 越少越好，够用即可 |
| 对话历史 | 增长 | 唯一会失控的部分，管理重点 |
| 当前输入 | 变动 | 用户本轮问题 + 挂载材料 |
| 输出预留 | 变动 | `max_tokens`，不预留会被历史挤占 |

误区：只盯上下文上限（「支持 128k」），忽略**输出预留**——历史塞满窗口时，要么请求被拒，要么输出被截断在半句话。

## token 估算是前置技能

各模型 tokenizer 不同，中文大致 **1 字 ≈ 0.6~1 token**（写于 2026-11，以所用模型的 tokenizer 实测为准）。上线前用官方计数接口或 tiktoken 类库标定自己的「字/token 比」，误差控制在 10% 内就够做预算了：

```ts
/** 粗估 token：标定过 ratio 后用于预算裁剪，不必精确 */
function estimateTokens(text: string, ratio = 0.8): number {
  return Math.ceil(text.length * ratio);
}
```

## 长对话的三种历史策略

按实现成本从低到高，可以叠加：

### 1. 滑动窗口（截断）

保留最近 N 轮 + 头部固定段（system + 首条关键说明），中间直接丢弃。实现最简单，代价是丢失中段细节——适合闲聊、轻任务。

### 2. 滚动摘要（压缩）

历史超过阈值时，把被挤出的旧轮次让模型**压缩成摘要**，以一条 system 消息的形式保留。细节有损但保住了事实脉络，是多轮客服、长任务的主流方案。

### 3. 检索式历史

全部历史落库（向量或关键词索引），每轮按当前问题**检索相关轮次**再注入。信息保真度最高、成本可控，适合跨数天的长任务。

```ts
interface Turn {
  role: "user" | "assistant";
  content: string;
}

/** 带预算的消息组装器：滑窗 + 滚动摘要 */
function assembleMessages(
  history: Turn[],
  summary: string | null,
  system: string,
  input: string,
  budgetTokens: number,
): Turn[] {
  const messages: Turn[] = [];
  let used = estimateTokens(system) + estimateTokens(input);

  // 摘要常驻（替代被压缩的旧历史）
  if (summary) {
    messages.push({ role: "user", content: `[历史摘要] ${summary}` });
    used += estimateTokens(`[历史摘要] ${summary}`);
  }

  // 从最新往回收，直到预算用尽
  const window: Turn[] = [];
  for (let i = history.length - 1; i >= 0; i--) {
    const cost = estimateTokens(history[i].content);
    if (used + cost > budgetTokens) break;
    used += cost;
    window.unshift(history[i]);
  }

  return [
    { role: "user", content: system },
    ...messages,
    ...window,
    { role: "user", content: input },
  ];
}
```

摘要的更新时机：每挤出一批旧轮次就增量更新一次摘要，而不是事后再补——被摘要替代的原文即可从窗口删除。

## 「中部遗忘」与关键信息位置

研究表明，长上下文中模型对**头部和尾部**的信息利用最好，中部内容容易被忽略（"Lost in the Middle"，Liu et al. 2023）。工程对策：

1. **重要指令放头尾**：system 在头，关键约束在当前输入（尾部）重申一遍；
2. **长材料切块编号**：让模型按编号引用，迫使它定位中部内容；
3. **别把「必须遵守」埋在 30k 字的第 15k 字处**——它大概率被跳过。

这与[结构化输出](/ai/engineering/structured-output)的 schema 示例位置同理：越重要的约束，越靠近注意力强的位置。

## 成本视角

历史是**每轮重复计费**的部分：10 轮对话后，第 1 轮的内容被发送了 10 次。压缩历史不只是为了窗口放得下，更是直接省钱——滚动摘要把 O(n²) 的累计 token 压到近似 O(n)。具体成本策略见[可观测性与成本](/ai/engineering/observability)。

::: tip 实践清单
① 组装前先分预算，给输出留 `max_tokens`；② 标定字/token 比而非拍脑袋；③ 长对话至少上滚动摘要；④ 重要约束头尾各放一次；⑤ 监控每请求 token 序列，发现线性膨胀立即压缩。
:::
