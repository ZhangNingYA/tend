/**
 * 实验目标
 *
 * 把 AI SDK 的流转换为标准 Response，理解服务端如何把流返回给浏览器。
 *
 * 运行后需要确认
 *
 * Response 保留状态码和 Content-Type，body 可以被浏览器或 fetch 客户端读取。
 */
import {
  createTextStreamResponse,
  streamText,
  toTextStream,
} from 'ai';

import { createModel, runExperiment } from './shared.js';

await runExperiment('05 将流转换为 Response', async () => {
  const result = streamText({
    model: createModel(),
    prompt: '用两句话解释 HTTP 流式响应。',
    maxOutputTokens: 120,
  });

  // result.stream 包含完整事件，toTextStream 只保留文本增量。
  const textStream = toTextStream({ stream: result.stream });

  // createTextStreamResponse 创建标准 Web Response。
  // 在 Astro、Node.js 或其他 Web 框架的 POST handler 中可以直接返回它。
  const response = createTextStreamResponse({
    stream: textStream,
  });

  console.log(`HTTP 状态：${response.status}`);
  console.log(`Content-Type：${response.headers.get('content-type')}`);

  // 实验环境没有浏览器，这里用 response.text() 模拟客户端消费 body。
  console.log('\n客户端收到的文本');
  console.log(await response.text());
});
