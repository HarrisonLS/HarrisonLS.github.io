# Agent

Agent = LLM + 工具 + **循环** + 状态。[工具调用](/ai/engineering/tool-calling)解决的是「一次调用怎么做对」，Agent 解决的是「几十次调用连起来不失控」。循环是力量来源，也是失控来源——本章核心就是给循环装上刹车和仪表。

## 两种范式：ReAct 与 Plan-execute

| 范式 | 流程 | 适用 | 风险 |
| --- | --- | --- | --- |
| **ReAct** | 思考一步 → 行动一步 → 观察 → 再思考 | 探索型任务、环境反馈丰富 | 短视、绕路、步数膨胀 |
| **Plan-execute** | 先产出完整计划 → 逐步执行 → 必要时重规划 | 目标明确、步骤可预判 | 计划僵化，环境变化时不肯改 |

实践常用混合形态：先让模型产计划（用户可审阅、可纠偏），执行中按 ReAct 微调。让用户在**计划阶段**介入，比在错误结果后返工便宜一个数量级——这与你提示词笔记里的[项目审计与治理](/ai/prompt/workflow)「有把握直接做、没把握列出来等审查」是同一个分级行动思想。

## 失控模式与刹车

四种典型失控，每种配一个刹车：

1. **死循环**：反复调用同一工具同一参数 → 重复检测（连续相同调用即熔断）+ 硬性步数上限；
2. **目标漂移**：十几步后忘了最初要干嘛 → 每轮把**任务目标原文**注入上下文头部（[中部遗忘](/ai/engineering/context-window)的对策）；
3. **工具幻觉**：调用不存在的工具或编造参数 → 强 schema 校验 + 可用工具清单回填（见第 4 章）；
4. **成本失控**：步数 × 每步 token 无上限 → **预算熔断**：token 或金额达到阈值立即终止并汇报已完成部分。

```ts
interface AgentConfig {
  maxSteps: number; // 步数硬上限
  tokenBudget: number; // token 预算
  goal: string; // 任务目标原文，每轮重注入
}

async function runAgent(config: AgentConfig) {
  const seen = new Set<string>(); // 重复调用检测
  let usedTokens = 0;

  for (let step = 0; step < config.maxSteps; step++) {
    const response = await callModel({
      system: `任务目标：${config.goal}\n可用工具：${toolList()}`,
      messages: /* 历史 + 本轮 */,
    });
    usedTokens += response.usage.total_tokens;

    if (usedTokens > config.tokenBudget) {
      return summarize("预算耗尽，已终止", step);
    }

    const call = response.toolCalls?.[0];
    if (!call) return response.content; // 无工具调用 = 最终回答

    const fingerprint = `${call.name}:${call.arguments}`;
    if (seen.has(fingerprint)) {
      return summarize("检测到重复调用，已终止", step);
    }
    seen.add(fingerprint);

    // 执行 → 结果回填 → 下一轮（循环体见工具调用一章）
  }
  return summarize("达到步数上限，已终止", config.maxSteps);
}
```

终止时**必须汇报已完成的部分和终止原因**，而不是静默失败——半成品结果对用户往往仍有价值。

## 多 Agent 分工

单 Agent 上下文里混着「执行」和「评审」两种角色时，确认偏差会让它既当运动员又当裁判。拆成多 Agent 的收益不是玄学，就是**职责隔离**：

- **author / reviewer**：执行者产出，评审者只拿结果（不给实现过程）挑毛病——你收录的[视觉评审循环](/ai/prompt/workflow)就是雏形：评审 Agent 只看截图不看代码，强制从效果验收；
- **主 Agent + 探索 Agent**：探索型子任务（全仓库搜索、批量读文件）外包给子 Agent，只把结论带回主上下文——节省主 Agent 的[上下文预算](/ai/engineering/context-window)。

代价是复杂度：多 Agent 间的消息协议、失败传播、成本归因都要自己管。**先单 Agent 跑通，确认上下文或职责冲突真实存在，再拆**。

## MCP：工具接入的标准化

[Model Context Protocol](https://modelcontextprotocol.io)（Anthropic 2024-11 开源）把「工具/资源如何暴露给模型」标准化成客户端-服务器协议：一次实现的 MCP server 可以被任何支持协议的宿主（编辑器、Agent 框架）复用。判断标准很简单——**工具要被多个宿主/应用共用才值得 MCP 化**；单应用内部工具直接走第 4 章的函数定义更简单。

## 记忆：短期与长期

- **短期记忆** = 当前会话的上下文管理（截断/压缩，见第 2 章）；
- **长期记忆** = 跨会话持久化：事实抽取入库（「用户偏好简短回复」），下轮会话开始时**检索注入**而不是全量塞入。长期记忆本质是一个面向自身的 RAG（复用[第 5 章](/ai/engineering/rag)的检索与评估方法）。

::: tip 实践清单
① 循环三刹车：步数、预算、重复检测；② 目标原文每轮重注入；③ 计划先行，用户在计划点可介入；④ 终止必须汇报半成品；⑤ 多 Agent 先确认职责冲突再拆；⑥ MCP 只为复用而生；⑦ 长期记忆按 RAG 建，可评估可召回。
:::
