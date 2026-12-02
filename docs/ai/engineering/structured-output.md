# 结构化输出

模型输出要被程序消费（渲染表格、存库、触发分支），前提是**输出稳定可解析**。这是 AI 应用工程的第一课：自由文本 demo 可以容忍偶尔跑偏，结构化输出不行——一次解析失败就是一次功能故障。

三层防线：**API 层强约束 → 提示词层弱约束 → 解析层容错修复**。生产应用三层都要有，依赖任何单层都会在长尾 case 上翻车。

## API 层：让约束发生在解码阶段

最强的约束是让模型在解码阶段就不可能输出非法结构（写于 2026-11，能力以各官方文档为准）：

- **OpenAI**：`response_format` 的 `json_schema` 模式（2024-08 推出 Structured Outputs），传入 JSON Schema 后严格遵循；
- **Anthropic**：无独立参数，官方推荐用 **tool_use 强制 schema**（`tool_choice` 指定必调的工具），工具入参即结构化输出；
- **Google Gemini**：`responseMimeType: "application/json"` + `responseSchema`；
- 多数厂商至少提供 **JSON mode**（只保证合法 JSON，不保证字段结构）。

```ts
// OpenAI 风格示意：schema 层强约束
const response = await client.chat.completions.create({
  model: "gpt-4o-mini",
  messages,
  response_format: {
    type: "json_schema",
    json_schema: {
      name: "book_summary",
      strict: true,
      schema: {
        type: "object",
        properties: {
          title: { type: "string" },
          points: { type: "array", items: { type: "string" } },
        },
        required: ["title", "points"],
        additionalProperties: false,
      },
    },
  },
});
```

`strict: true` + `additionalProperties: false` + 全字段 `required` 是严格模式的常规组合；不支持可选字段时，用 `null` 充当缺省值再在业务层转换。

## 提示词层：schema 写进指令

API 不支持、或本地/私有模型场景下退化为提示词约束（弱约束，小模型尤甚）：

```text
请分析下面的报错日志，严格按 JSON 输出，不要输出任何其他文字：

{
  "error_type": "string，错误分类",
  "root_cause": "string，一句话根因",
  "fix_suggestion": "string，修复建议",
  "confidence": 0 到 1 之间的数字
}

"""
{粘贴日志}
"""
```

技巧：给出**字面 schema 示例**（而不是 zod/JSON Schema 原文）、声明「不要输出任何其他文字」、字段用一句中文说明语义。少样本示例（输入日志 → 输出 JSON）能进一步提升稳定性，参见[常用技巧](/ai/prompt/)。

## 解析层：容错与修复链

无论上层多强，都要假设输出会脏。常见脏形态与对策：

| 脏形态 | 典型原因 | 对策 |
| --- | --- | --- |
| ` ```json ... ``` ` 围栏包裹 | 模型习惯 Markdown | 剥离围栏 |
| JSON 前后有解释文字 | 弱约束模型 | 截取首个 `{` 到最后一个 `}` |
| 尾逗号、单引号 | 小模型高频 | 清洗后重试 |
| 字段缺失/类型漂移 | schema 理解偏差 | 校验失败 → 二次修复请求 |

修复链按成本从低到高依次尝试，直到成功或兜底：

```ts
/** 容错提取 JSON：剥离围栏与废话后解析，失败返回 null */
function extractJSON<T>(raw: string): T | null {
  let text = raw.trim();

  // 1. 剥离 markdown 围栏（```json ... ``` 或 ``` ... ```）
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (fence) text = fence[1];

  // 2. 截取首个 { 到最后一个 }，丢掉前后解释文字
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  const candidate = text.slice(start, end + 1);

  try {
    return JSON.parse(candidate) as T;
  } catch {
    // 3. 清洗常见脏字符后重试
    const cleaned = candidate
      .replace(/,\s*([}\]])/g, "$1") // 尾逗号
      .replace(/'/g, '"'); // 单引号（值内含撇号时会误伤，仅作兜底）
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      return null;
    }
  }
}
```

解析成功不等于**语义合法**。用 zod 做 schema 校验，失败把错误信息喂回模型二次修复，是通用且有效的模式：

```ts
import { z } from "zod";

const BookSummary = z.object({
  title: z.string(),
  points: z.array(z.string()).min(1),
  confidence: z.number().min(0).max(1),
});

async function toStructured(raw: string) {
  const parsed = extractJSON<unknown>(raw);
  if (parsed) {
    const result = BookSummary.safeParse(parsed);
    if (result.success) return result.data;
    // 校验失败：把具体错误告诉模型，要求按 schema 修复
    const repaired = await client.chat.completions.create({
      messages: [
        { role: "user", content: raw },
        {
          role: "user",
          content: `上面的 JSON 不符合要求：${result.error.message}\n请只输出修复后的 JSON，不要其他文字。`,
        },
      ],
    });
    const retry = extractJSON<unknown>(repaired.choices[0].message.content ?? "");
    const retryResult = retry ? BookSummary.safeParse(retry) : null;
    if (retryResult?.success) return retryResult.data;
  }
  // 兜底：宁可给默认值也不要让链路崩掉
  return { title: "", points: [], confidence: 0 };
}
```

修复链的每一环都要打点记录命中率——第 3 环兜底率突然升高，通常意味着上游模型或提示词出了问题。

## 流式场景的坑

流式输出与结构化输出天然冲突：**分片到达的 JSON 不完整，不能边流边 `JSON.parse`**。两种工程解法：

1. **整体缓冲**：结构化部分不流式，等完整后一次性解析（简单，牺牲体验，适合后台任务）；
2. **增量解析**：用流式 JSON 解析器按前缀解析已到达部分（如边流边渲染已完成的数组项），复杂度高，适合长列表的打字机渲染。

折中做法是「混合流式」：模型的自然语言说明走流式，末尾的结构化结论走缓冲。

## 评估指标

结构化输出可以被客观度量，这让它成为评估体系（本目录后续章节）最友好的切入：

- **合法率**：`JSON.parse` 成功率；
- **schema 命中率**：zod 校验通过率；
- **修复链分布**：直出成功 / 清洗成功 / 二次修复 / 兜底的比例。

上线后按周观察分布变化，是发现模型版本漂移最早的信号。

::: tip 实践清单
上线前自查：① 能用 API 强约束就不用纯提示词；② 解析层保留围栏剥离与截取；③ zod 校验 + 二次修复 + 默认值兜底；④ 修复链各环节打点；⑤ 流式与结构化冲突时明确选择缓冲或增量方案。
:::
