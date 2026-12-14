/**
 * 实验目标
 *
 * 使用 streamText 和 textStream 逐段读取模型输出。
 *
 * 运行后需要确认
 *
 * 文本会在生成过程中持续写入终端，调用结束后才得到最终 usage 和 finishReason。
 */
import { streamText } from 'ai';

import {
  createModel,
  printStreamSummary,
  runExperiment,
} from './shared.js';

await runExperiment('01 基础流式文本生成', async () => {
  /**
   * streamText 会立即返回一个流式结果对象。
   * textStream 只暴露文本片段，适合直接连接聊天界面的文本区域。
   */
  const result = streamText({
    model: createModel(),
    prompt: '用四句话解释为什么聊天应用常常使用流式输出。',
    maxOutputTokens: 160,
  });

  console.log('\n模型输出');

  // for await 会在每个文本片段到达时继续执行。
  for await (const textDelta of result.textStream) {
    process.stdout.write(textDelta);
  }

  // 文本流消费结束后，usage 和 finishReason 才代表最终状态。
  await printStreamSummary(result);
});
