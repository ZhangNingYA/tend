/**
 * 实验目标
 *
 * 使用 result.stream 观察一次流式生成从开始到结束的完整事件顺序。
 * 这个入口包含文本区块、模型步骤和最终完成状态，适合理解事件各自负责什么。
 *
 * 运行后需要确认
 *
 * 1. text-delta 是文本增量，多个增量拼起来才是完整回答。
 * 2. finish-step 表示一次模型步骤结束，finish 表示整个生成结束。
 * 3. 消费完 stream 后，才能读取最终的 usage 和 finishReason。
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
    prompt: '用三句话说明流式响应的生命周期，并说明为什么需要等待流结束后读取用量。',
    maxOutputTokens: 140,
  });

  const events: string[] = [];
  let text = '';
  let textDeltaCount = 0;

  // result.stream 是完整事件流。事件到达顺序就是这次请求的实际生命周期。
  for await (const part of result.stream) {
    const sequence = events.length + 1;

    switch (part.type) {
      case 'start':
        events.push(`#${sequence} start       | 整个流开始`);
        break;
      case 'start-step':
        events.push(`#${sequence} start-step   | 模型步骤开始，警告 ${part.warnings.length} 条`);
        break;
      case 'text-start':
        events.push(`#${sequence} text-start   | 文本区块 ${part.id} 开始`);
        break;
      case 'text-delta':
        text += part.text;
        textDeltaCount += 1;
        events.push(`#${sequence} text-delta   | 第 ${textDeltaCount} 段 ${JSON.stringify(part.text)}`);
        break;
      case 'text-end':
        events.push(`#${sequence} text-end     | 文本区块 ${part.id} 结束`);
        break;
      case 'finish-step':
        events.push(
          `#${sequence} finish-step  | 模型 ${part.response.modelId ?? '未知'}，原因 ${part.finishReason}，输出 ${part.usage.outputTokens ?? '未知'} tokens`,
        );
        break;
      case 'finish':
        events.push(`#${sequence} finish       | 整个生成结束，原因 ${part.finishReason}`);
        break;
      case 'error':
        events.push(`#${sequence} error        | ${String(part.error)}`);
        break;
      default:
        // 工具调用、多步骤执行和推理内容会产生其他事件类型。
        events.push(`#${sequence} ${part.type.padEnd(12)} | 当前实验未展开该事件的数据`);
    }
  }

  console.log('\n事件时间线');
  console.log(events.join('\n'));

  console.log('\n拼接后的文本');
  console.log(text);

  console.log(`\ntext-delta 事件共 ${textDeltaCount} 段`);

  // stream 消费完成后再读取 PromiseLike 字段，才能得到最终值。
  await printStreamSummary(result);
});
