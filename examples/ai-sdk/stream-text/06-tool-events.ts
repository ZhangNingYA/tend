/**
 * 实验目标
 *
 * 在 streamText 中观察工具调用事件。
 *
 * 文本流实验通常只打印 text-delta。加入工具后，还需要观察 tool-call、
 * tool-result 和 finish-step，才能知道文本为什么暂时没有继续输出。
 */
import { isStepCount, streamText, tool } from 'ai';
import { z } from 'zod';

import { createModel, printStreamSummary, runExperiment } from './shared.js';

const getTask = tool({
  description: '读取一个学习任务的状态。',
  inputSchema: z.object({
    taskId: z.string().describe('任务编号，例如 task-001'),
  }),
  execute: async ({ taskId }) => ({
    taskId,
    status: 'in_progress',
    nextAction: '继续完成 streamText 工具事件实验',
  }),
});

await runExperiment('06 流式工具调用事件', async () => {
  const result = streamText({
    model: createModel(),
    tools: { getTask },
    stopWhen: isStepCount(2),
    prepareStep({ stepNumber }) {
      // 第一轮强制工具调用，第二轮允许模型读取结果后输出文本。
      return stepNumber === 0
        ? { toolChoice: { type: 'tool', toolName: 'getTask' } }
        : { toolChoice: 'auto' };
    },
    prompt: '请查询 task-001，然后用一句话说明下一步行动。',
  });

  console.log('\n事件输出');

  for await (const part of result.stream) {
    switch (part.type) {
      case 'tool-call':
        console.log(`[tool-call] ${part.toolName} ${JSON.stringify(part.input)}`);
        break;
      case 'tool-result':
        console.log(`[tool-result] ${JSON.stringify(part.output)}`);
        break;
      case 'tool-error':
        console.error(`[tool-error] ${JSON.stringify(part.error)}`);
        break;
      case 'text-delta':
        process.stdout.write(part.text);
        break;
      case 'finish-step':
        console.log(`\n[finish-step] ${part.finishReason}`);
        break;
      case 'finish':
        console.log(`[finish] ${part.finishReason}`);
        break;
      case 'error':
        console.error('[error]', part.error);
        break;
      default:
        // start、start-step 和文本区块事件也属于完整流的一部分。
        console.log(`[${part.type}]`);
    }
  }

  // 读取 text 会等待最终文本 Promise。即使事件循环结束，后续步骤仍可能有错误，
  // 所以完整实验需要在消费流后再读取一次汇总结果。
  console.log('\n最终文本');
  console.log(await result.text);
  console.log(`步骤数：${(await result.steps).length}`);
  await printStreamSummary(result);
});
