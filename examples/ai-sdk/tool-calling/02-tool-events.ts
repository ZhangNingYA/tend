/**
 * 实验目标
 *
 * 使用工具执行生命周期回调记录工具开始和结束。
 *
 * 运行后需要确认
 *
 * 模型调用、工具执行和最终回答属于不同阶段，应用可以分别记录它们。
 */
import { generateText, isStepCount, tool } from 'ai';
import { z } from 'zod';

import { createModel, printUsage, runExperiment } from './shared.js';

const listTasks = tool({
  description: '查询当前用户的待办任务列表。',
  inputSchema: z.object({
    status: z.enum(['all', 'pending', 'in_progress']).describe('任务状态筛选'),
  }),
  execute: async ({ status }) => {
    const tasks = [
      { title: '运行 streamText 实验', status: 'in_progress' },
      { title: '整理结构化输出笔记', status: 'pending' },
    ];

    if (status === 'all') return tasks;
    return tasks.filter((task) => task.status === status);
  },
});

await runExperiment('02 工具执行生命周期', async () => {
  const result = await generateText({
    model: createModel(),
    tools: { listTasks },
    stopWhen: isStepCount(3),
    prepareStep({ stepNumber }) {
      // 第一轮必须产生工具调用，第二轮允许模型读取工具结果并生成建议。
      // 这是多步骤工具调用中很容易忽略的细节。
      return stepNumber === 0
        ? { toolChoice: { type: 'tool', toolName: 'listTasks' } }
        : { toolChoice: 'auto' };
    },
    prompt: '列出我当前正在进行的任务，并给出一个简短建议。',
    onToolExecutionStart({ toolCall }) {
      console.log(`\n[工具开始] ${toolCall.toolName}`);
      console.log(`参数：${JSON.stringify(toolCall.input)}`);
    },
    onToolExecutionEnd({ toolCall, toolOutput }) {
      console.log(`[工具结束] ${toolCall.toolName}`);
      console.log(`结果：${JSON.stringify(toolOutput)}`);
    },
  });

  console.log('\n模型最终回答');
  console.log(result.text);
  console.log(`步骤数：${result.steps.length}`);
  printUsage(result);
});
