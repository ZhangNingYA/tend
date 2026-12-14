/**
 * 实验目标
 *
 * 使用 onStart、onChunk、onEnd 和 onError 记录流式调用生命周期。
 *
 * 运行后需要确认
 *
 * 回调适合写日志、统计首个片段时间和记录最终结果，textStream 适合把内容交给消费者。
 */
import { streamText } from 'ai';

import {
  createModel,
  printStreamSummary,
  runExperiment,
} from './shared.js';

await runExperiment('03 流式生命周期回调', async () => {
  const startedAt = Date.now();
  let chunkCount = 0;
  let firstTextAt: number | undefined;

  const result = streamText({
    model: createModel(),
    prompt: '用一段简短文字解释流式响应中的回调函数。',
    maxOutputTokens: 140,

    // onStart 在模型调用开始前执行，可以记录请求开始时间。
    onStart() {
      console.log('[onStart] 请求开始');
    },

    // onChunk 会收到所有流事件，不只包含 text-delta。
    onChunk({ chunk }) {
      chunkCount += 1;

      if (chunk.type === 'text-delta' && firstTextAt === undefined) {
        firstTextAt = Date.now();
      }
    },

    // onError 用于记录流式过程中出现的错误。
    onError({ error }) {
      console.error('[onError]', error);
    },

    // onEnd 在模型响应和工具执行全部结束后执行。
    onEnd({ finishReason, usage }) {
      console.log(`[onEnd] 完成原因：${finishReason}`);
      console.log(`[onEnd] 输出 token：${usage.outputTokens ?? '未知'}`);
    },
  });

  console.log('\n流式文本');
  for await (const textDelta of result.textStream) {
    process.stdout.write(textDelta);
  }

  const firstTextDelay = firstTextAt === undefined
    ? '未知'
    : `${firstTextAt - startedAt} ms`;

  console.log(`\n\n事件数量：${chunkCount}`);
  console.log(`首个文本片段延迟：${firstTextDelay}`);
  await printStreamSummary(result);
});
