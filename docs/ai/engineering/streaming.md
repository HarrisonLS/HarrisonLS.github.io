# 流式输出

非流式请求的体验公式很残酷：**用户盯着空白页等 8~30 秒**。流式输出把「等全部生成完」变成「首 token 即可见」，感知延迟从总时长降到首 token 延迟（TTFT），这是 AI 应用体验提升性价比最高的一环。但它引入一整层工程细节：协议、解析、渲染、中断、错误恢复。

## 协议选择：SSE 为主

| 协议 | 适用 | 备注 |
| --- | --- | --- |
| **SSE** | 单向流式文本，绝大多数场景 | HTTP 原生、自动重连、经过代理友好 |
| WebSocket | 需要双向实时（语音、协作） | 对纯文本流是过度设计 |
| 分块 JSON | 内部服务调用 | 需自定义协议 |

模型 API 的流式响应本身就是 SSE 格式（`text/event-stream`），多数时候你的服务端做的是**转发 + 聚合**。

## 服务端：解析与转发

Node 侧解析 SSE 流的要点：**按事件边界切分**，而不是按 chunk 切分——一次网络 chunk 可能包含半个事件或两个半事件：

```ts
/** 转发模型 SSE 流为前端 SSE，边转发边聚合完整文本 */
async function proxyStream(upstream: Response, res: ServerResponse) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });

  const decoder = new TextDecoder();
  let buffer = ""; // 跨 chunk 的事件缓冲
  let full = "";

  for await (const chunk of upstream.body!) {
    buffer += decoder.decode(chunk, { stream: true });

    // SSE 事件以空行分隔；按事件解析，剩余半截留在 buffer
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const event of events) {
      const data = event
        .split("\n")
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trim())
        .join("");
      if (!data || data === "[DONE]") continue;

      const delta = JSON.parse(data).choices?.[0]?.delta?.content ?? "";
      if (delta) {
        full += delta;
        res.write(`data: ${JSON.stringify({ delta })}\n\n`);
      }
    }
  }
  res.write(`data: ${JSON.stringify({ done: true, full })}\n\n`);
  res.end();
}
```

聚合 `full` 不是多余动作——落库、审计、成本统计都需要完整文本，流式路径上顺手做掉，别再发一次请求。

## 前端：渲染节流

朴素实现（每收到一个 delta 就 `textContent +=`）在高频 token 下会把主线程打满。用 `requestAnimationFrame` 合帧：

```ts
async function renderStream(
  url: string,
  el: HTMLElement,
  signal: AbortSignal,
) {
  const res = await fetch(url, { signal });
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();

  let pending = ""; // 待渲染缓冲
  let dirty = false;

  const flush = () => {
    el.textContent += pending;
    pending = "";
    dirty = false;
  };

  const pump = async () => {
    const { done, value } = await reader.read();
    if (done) {
      flush();
      return;
    }
    // 解析 SSE delta（此处省略解析，同服务端逻辑）
    pending += parseDelta(decoder.decode(value));
    if (!dirty) {
      dirty = true;
      requestAnimationFrame(flush); // 每帧最多写一次 DOM
    }
    pump();
  };
  pump();
}
```

移动端长文还要注意容器高度坍塌（打字机滚动跟随），用 `scrollIntoView` 节流到帧级即可。

## 中断：唯一正确的姿势

用户停止生成 = 前端 `AbortController.abort()` → 服务端感知连接断开 → **透传 abort 给上游模型请求**。三层缺一层都会白烧钱：

```ts
req.on("close", () => upstreamAbort.abort()); // 连接断开即取消上游
```

中断后**已生成的部分内容要保留**（连同「已停止」标记一起落库），而不是清空——用户停在半截时刷新页面，能看到中断前的内容，这是体验分水岭。

## 流中的错误恢复

流式最大的坑：**错误发生在流中间**——前 500 字已经渲染出去了，此刻上游 500 了。对策分两层：

1. **协议层**：SSE 事件流里混入错误事件（`data: {"error": "..."}`），前端区分渲染而不是让 EventSource 静默断开；
2. **体验层**：已渲染内容保留 + 行内错误提示 + 「从此处继续」按钮（携带已生成文本请求续写）。

与[结构化输出](/ai/engineering/structured-output)的冲突在此汇合：JSON 不能边流边 `parse`，需要缓冲或增量解析——两章的方案按业务取舍。

::: tip 实践清单
① SSE 按事件边界解析，跨 chunk 缓冲必须有；② 服务端顺手聚合全文；③ 前端 rAF 合帧渲染；④ abort 三层贯通；⑤ 中断保留半截内容；⑥ 流中错误用事件流传递 + 断点续写；⑦ 监控 TTFT 与流中断率。
:::
