# 工具调用

Function Calling 是模型从「会说」到「会做」的跳板，也是不可靠的重灾区：参数编造、重复调用、超时挂死、错误后循环崩掉。本章把工具调用从 demo 写法升级为**可生产的调用循环**。

## 工具定义质量决定调用质量

模型选不选这个工具、参数填得对不对，**几乎完全取决于 schema 和描述**。定义三原则：

1. **描述写给「不看代码的读者」**：说明什么时候该用、什么时候不该用（负面示例比正面描述更能防误用）；
2. **参数名自解释**：`user_query` 好过 `q`；枚举值用字面语义（`"asc"/"desc"` 好过 `0/1`）；
3. **必填最小化**：每个必填参数都是模型的一次负担，能推导的放可选并给默认值。

```ts
const tools = [
  {
    type: "function",
    function: {
      name: "search_orders",
      description:
        "按条件查询订单。适用于用户询问订单状态、历史订单。" +
        "不适用于修改订单（那是 update_order）。",
      parameters: {
        type: "object",
        properties: {
          order_id: {
            type: "string",
            description: "订单号，形如 SO-20261124-XXXX；用户没给就不要编造",
          },
          status: {
            type: "string",
            enum: ["pending", "shipped", "done"],
            description: "按状态过滤；用户未指定时不要传",
          },
        },
        required: ["order_id"],
      },
    },
  },
];
```

「用户没给就不要编造」这句描述本身就是提示词——写在 schema 里的约束比事后校验更便宜。

## 可靠调用循环

完整循环是：**模型请求工具 → 校验参数 → 执行 → 结果回填 → 模型继续**，直到模型给出最终回答或触发保护上限。每一环都有失败模式：

| 环节 | 失败模式 | 对策 |
| --- | --- | --- |
| 请求工具 | 调用不存在的工具（幻觉） | 回填「无此工具 + 可用列表」让它重选 |
| 校验参数 | 字段缺失、类型漂移 | zod 校验失败 → 错误喂回重试（1~2 次） |
| 执行 | 超时、异常 | 超时上限 + 结构化错误返回，**不抛裸异常** |
| 回填 | 结果塞爆上下文 | 截断 + 「完整结果已存储，可用 id 查询」 |
| 继续 | 无限循环调用 | 步数上限 + 重复调用检测 |

```ts
import { z } from "zod";

const Args = z.object({
  order_id: z.string().regex(/^SO-\d{8}-\d{4}$/),
  status: z.enum(["pending", "shipped", "done"]).optional(),
});

async function runToolCall(
  execute: (args: unknown) => Promise<unknown>,
  call: { name: string; arguments: string },
): Promise<string> {
  const raw = JSON.parse(call.arguments); // 解析容错见结构化输出一章

  // 校验失败：把具体错误作为工具结果喂回，而不是抛异常终止
  const parsed = Args.safeParse(raw);
  if (!parsed.success) {
    return JSON.stringify({
      error: "参数不合法",
      detail: parsed.error.message,
      hint: "请修正参数后重试；订单号格式为 SO-YYYYMMDD-XXXX",
    });
  }

  try {
    const result = await withTimeout(execute(parsed.data), 8_000);
    // 控制回填体积：大结果截断
    return JSON.stringify(truncate(result, 4_000));
  } catch (err) {
    return JSON.stringify({
      error: "工具执行失败",
      detail: err instanceof Error ? err.message : String(err),
    });
  }
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`timeout after ${ms}ms`)), ms),
    ),
  ]);
}
```

两个关键设计：**工具结果是给模型看的提示词**——错误信息写清楚「怎么补救」，模型下一轮就能自愈；**幂等保障在业务侧**——模型可能对同一参数重复调用，写操作工具要用幂等键（`idempotency_key`）去重，这是防御模型重复行为的最后一道闸。

## 并行调用

较新的模型支持一次返回多个工具调用（`tool_calls` 数组），互相独立的调用应并行执行再统一回填；有依赖的（先查再改）不要并行——描述里写明依赖关系，模型大多数时候会遵守。

## 工具太多怎么办

单个请求挂 20+ 工具时选择质量明显下降。两种收敛方案：

1. **分组路由**：先让模型（或便宜模型）从「工具目录」里挑类别，再带着该组工具进主循环；
2. **检索式工具**：工具描述向量化，按用户意图检索 top-k 再注入。

工具数量是个被低估的上下文成本——每个工具的 schema 都在每轮请求里重复计费，顺手呼应[上下文窗口管理](/ai/engineering/context-window)。

::: tip 实践清单
① schema 描述含负面示例；② 校验失败错误喂回而非抛异常；③ 执行超时上限 + 结构化错误；④ 大结果截断；⑤ 步数与重复调用双上限；⑥ 写操作幂等键；⑦ 工具超过 10 个考虑分组路由；⑧ 打点记录：调用成功率、校验失败率、平均循环轮数。
:::
