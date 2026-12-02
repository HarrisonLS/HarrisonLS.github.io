import{_ as n,o as a,c as p,a3 as e}from"./chunks/framework.CNCDq11_.js";const m=JSON.parse('{"title":"开发向提示词模板","description":"","frontmatter":{},"headers":[],"relativePath":"ai/prompt/development.md","filePath":"ai/prompt/development.md"}'),l={name:"ai/prompt/development.md"};function i(r,s,c,t,b,u){return a(),p("div",null,[...s[0]||(s[0]=[e(`<h1 id="开发向提示词模板" tabindex="-1">开发向提示词模板 <a class="header-anchor" href="#开发向提示词模板" aria-label="Permalink to &quot;开发向提示词模板&quot;">​</a></h1><p>面向代码类任务的单发模板，方法论见<a href="/ai/prompt/">基础知识与技巧</a>。以下模板可直接复制后替换占位内容使用。</p><h2 id="代码生成" tabindex="-1">代码生成 <a class="header-anchor" href="#代码生成" aria-label="Permalink to &quot;代码生成&quot;">​</a></h2><div class="language-text vp-adaptive-theme line-numbers-mode"><button title="Copy Code" class="copy"></button><span class="lang">text</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>你是一位资深前端工程师。</span></span>
<span class="line"><span>请用 {技术栈，如 Vue 3 + TypeScript} 实现以下功能：</span></span>
<span class="line"><span>{功能描述}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>要求：</span></span>
<span class="line"><span>1. {具体要求，如：组件拆分合理、事件命名清晰}；</span></span>
<span class="line"><span>2. 代码中的注释使用中文；</span></span>
<span class="line"><span>3. 先给出文件结构，再给出完整代码。</span></span></code></pre><div class="line-numbers-wrapper" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br></div></div><p>当代码生成任务有明确的交付形态和质量标准时，可以把约束写得更完整。下面是一个创意编程（3D 可视化）的进阶范例，输出格式、资源、交互、性能、可维护性全部是可验证的要求：</p><div class="language-text vp-adaptive-theme line-numbers-mode"><button title="Copy Code" class="copy"></button><span class="lang">text</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>帮我做一个单文件的 HTML 网页，用 Three.js 实现一个可以自由浏览的 3D 场景。</span></span>
<span class="line"><span></span></span>
<span class="line"><span>场景是：</span></span>
<span class="line"><span>【你想要的画面，越具体越好。比如：重庆洪崖洞的夜景，层层叠叠的吊脚楼亮着暖黄色的灯，前面是嘉陵江，江上有游船，旁边是千厮门大桥，远处是城市的楼群】</span></span>
<span class="line"><span></span></span>
<span class="line"><span>要求：</span></span>
<span class="line"><span>1. 所有模型和贴图都用代码生成，不要引用任何外部的图片和模型文件；</span></span>
<span class="line"><span>2. 支持鼠标拖动旋转视角、滚轮缩放；</span></span>
<span class="line"><span>3. 画面要有氛围感，重点处理光照、雾气和色调；</span></span>
<span class="line"><span>4. 在普通的笔记本上也要流畅，加载的时候显示进度；</span></span>
<span class="line"><span>5. 主要物体都做成独立的组件，方便我后面单独修改。</span></span></code></pre><div class="line-numbers-wrapper" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br><span class="line-number">9</span><br><span class="line-number">10</span><br><span class="line-number">11</span><br></div></div><p>注意【】里的场景描述是变量：约束固定、创意可替换，换一段画面描述就能复用整段模板。</p><h2 id="代码审查" tabindex="-1">代码审查 <a class="header-anchor" href="#代码审查" aria-label="Permalink to &quot;代码审查&quot;">​</a></h2><div class="language-text vp-adaptive-theme line-numbers-mode"><button title="Copy Code" class="copy"></button><span class="lang">text</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>你是一位代码审查者。</span></span>
<span class="line"><span>请审查下面的代码，按以下维度逐项给出意见：</span></span>
<span class="line"><span></span></span>
<span class="line"><span>1. 正确性：是否有逻辑错误或边界问题；</span></span>
<span class="line"><span>2. 可读性：命名与结构是否清晰；</span></span>
<span class="line"><span>3. 性能：是否存在明显的性能问题；</span></span>
<span class="line"><span>4. 安全性：是否存在注入、XSS 等风险。</span></span>
<span class="line"><span></span></span>
<span class="line"><span>对每个问题标注严重程度（高 / 中 / 低），并给出修改建议。</span></span>
<span class="line"><span>没有问题的维度直接写「无」。</span></span>
<span class="line"><span></span></span>
<span class="line"><span>&quot;&quot;&quot;</span></span>
<span class="line"><span>{粘贴代码}</span></span>
<span class="line"><span>&quot;&quot;&quot;</span></span></code></pre><div class="line-numbers-wrapper" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br><span class="line-number">9</span><br><span class="line-number">10</span><br><span class="line-number">11</span><br><span class="line-number">12</span><br><span class="line-number">13</span><br><span class="line-number">14</span><br></div></div>`,9)])])}const d=n(l,[["render",i]]);export{m as __pageData,d as default};
