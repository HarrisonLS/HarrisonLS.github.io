# RAG

RAG demo 十分钟能搭，效果调优三个月无门——因为链路有六环（切块 → 嵌入 → 存储 → 检索 → 重排 → 生成），**任何一环烂都会表现为「回答不准」，而多数人只在生成环节（改提示词）打转**。本章的主轴是分层定位：先测检索，再测生成，对症下药。

## 先建立分层评估（本章最重要的一节）

准备一组 golden 问答对（问题 + 正确答案所在的源文档块），然后分两层测：

```ts
interface GoldenCase {
  question: string;
  expectedChunkIds: string[]; // 正确答案所在的块
}

/** 检索层：正确块是否被召回（不看生成，先保证「找得到」） */
function evaluateRetrieval(
  cases: GoldenCase[],
  retrieve: (q: string) => { chunkId: string }[],
  k = 5,
): { hitRate: number; mrr: number } {
  let hits = 0;
  let mrrSum = 0;

  for (const c of cases) {
    const retrieved = retrieve(c.question).slice(0, k).map((r) => r.chunkId);
    const firstRank = retrieved.findIndex((id) =>
      c.expectedChunkIds.includes(id),
    );
    if (firstRank >= 0) {
      hits++;
      mrrSum += 1 / (firstRank + 1);
    }
  }

  return {
    hitRate: hits / cases.length, // 命中率：正确块进 top-k 的比例
    mrr: mrrSum / cases.length, // 平均倒数排名：位置越靠前越好
  };
}
```

生成层另测两项：**忠实度**（答案是否只基于检索内容，不夹带幻觉）和**相关性**（是否回答了问题）——这两项可用 LLM as judge（见[评估体系](/ai/engineering/evals)）。

**诊断决策树**：命中率低 → 问题在检索链路（下文前三节）；命中了但答错 → 问题在生成（提示词、块太碎上下文不足）；都好但用户不满意 → 问题在数据覆盖（golden set 之外的长尾）。

## 分块：结构感知优于固定字数

朴素按 512 字硬切会把一个完整方案切成两半，两半各自都「答不了题」。

- **优先按文档结构切**：标题层级、段落边界，chunk 大小只是上限约束；
- **overlap 缓冲**：相邻块重叠 10~15%，防答案恰好骑缝；
- **块内自包含**：切完后每块带上文档标题与章节路径前缀（「《部署手册》/回滚 > 分批策略」），脱离原文也能被独立理解——这一条对命中率提升常超预期；
- **大小权衡**：太大稀释嵌入语义且挤占[上下文预算](/ai/engineering/context-window)，太小语义不完整。从 300~800 token 起步，用评估数据说话。

## 检索：混合检索是默认答案

纯向量检索的软肋是**专有名词**：产品代号「Alpha-7」、报错码 `ECONNRESET` 的嵌入向量和自然语义离得远，召回不稳。混合检索用两路互补：

- **BM25（关键词）**：精确词匹配，救专有名词；
- **向量（语义）**：同义改写，救「说法不同意思相同」。

融合用 **RRF（Reciprocal Rank Fusion）**，只需排名不需分数，简单且稳：

```ts
/** RRF 融合：k=60 是常用常数，抑制单路排名的极端影响 */
function fuseResults(
  keywordRanking: string[],
  semanticRanking: string[],
  k = 60,
): Map<string, number> {
  const scores = new Map<string, number>();
  const add = (ranking: string[]) =>
    ranking.forEach((id, rank) =>
      scores.set(id, (scores.get(id) ?? 0) + 1 / (k + rank + 1)),
    );
  add(keywordRanking);
  add(semanticRanking);
  return scores; // 值越大越靠前
}
```

## 重排：精度不够时的第二道筛

检索召回 top-50，用 **cross-encoder 重排**模型对「问题-块」对逐一精排，取 top-5 进生成。代价是延迟（几十对毫秒级推理），收益是精度——通常放在混合检索之后，命中率的最后一个台阶。

## 生成侧提示词

检索结果的组织方式直接决定忠实度：

```text
仅根据下面的资料回答问题。资料中没有的信息，直接回答「根据现有资料无法确定」，
不要补充外部知识。引用时注明资料编号，如 [1]。

[1] {块 1 标题}
{块 1 内容}

[2] {块 2 标题}
{块 2 内容}

问题：{用户问题}
```

「资料编号 + 注明出处」不是装饰——它把答案锚定在检索块上，是抑制幻觉最便宜的手段。

## 常见症状速查表

| 症状 | 大概率环节 | 首选动作 |
| --- | --- | --- |
| 专有名词/报错码查不到 | 检索 | 加 BM25，检查分块 |
| 召回了正确块但答错 | 生成 | 提示词加「仅依据资料」+ 引用编号 |
| 答案只有一半 | 分块 | 检查骑缝，加大 overlap |
| 换个问法就查不到 | 嵌入/检索 | 混合检索；评估同义改写覆盖 |
| 长文档主题漂移 | 分块 | 块加文档标题前缀 |
| 偶发幻觉 | 生成 | 忠实度 judge + 引用锚定 |

::: tip 实践清单
① 先建 golden set 和分层评估，再动手调优；② 分块走结构感知 + 自包含前缀；③ BM25 + 向量 + RRF 是默认配置；④ 精度不够上重排；⑤ 生成提示词带编号引用与「无法确定」出口；⑥ 每次改动只动一环并复测（同[提示词迭代](/ai/prompt/)的变量控制法）。
:::
