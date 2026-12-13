/**
 * 实验目标
 *
 * 使用 stream 读取文本之外的事件，理解流式调用中的开始、文本片段、步骤结束和完成事件。
 *
 * 运行后需要确认
 *
 * stream 提供更完整的事件信息，textStream 只保留文本增量。
 */
import { streamText } from 'ai';

import {
  createModel,
  printStreamSummary,
  runExperiment,
} from './shared.js';

await runExperiment('02 观察流式事件', async () => {
  const result = streamText({
    model: createModel(),
    prompt: '用三句话说明流式响应的生命周期。',
    maxOutputTokens: 140,
  });

  console.log('\n事件输出');

  // stream 中的每一项都有 type，可以据此分辨不同事件。
  for await (const part of result.stream) {
    switch (part.type) {
      case 'start':
        console.log('[start] 流开始');
        break;
      case 'text-start':
        console.log(`[text-start] 文本区块 ${part.id}`);
        break;
      case 'text-delta':
        // 文本增量是最常见的事件，单独输出内容。
        process.stdout.write(part.text);
        break;
      case 'text-end':
        console.log(`\n[text-end] 文本区块 ${part.id} 结束`);
        break;
      case 'finish-step':
        console.log(`[finish-step] 第 ${part.response.modelId} 个模型响应完成`);
        break;
      case 'finish':
        console.log(`[finish] ${part.finishReason}`);
        break;
      case 'error':
        console.error('[error]', part.error);
        break;
      default:
        // 其他事件会在工具调用、推理内容、来源或多步骤实验中出现。
        console.log(`[${part.type}]`);
    }
  }

  await printStreamSummary(result);
});
