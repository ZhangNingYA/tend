/**
 * 01 · 模型怎么知道下一步该做什么？
 *
 * ./run.sh 01                     观察回答里的「第 7 页」最早出现在哪里。
 * QUERY_ONLY=1 ./run.sh 01        只跑第一步，看看工具有没有执行。
 * TASK_ID=task-002 ./run.sh 01    只换编号，看看本地查询结果和回答怎样变化。
 * TASK_ID=task-999 ./run.sh 01    编号格式正确，但本地没有这条记录。
 */
import { generateText, isStepCount, tool } from 'ai';
import { z } from 'zod';

import { createModel, printUsage, runExperiment } from './shared.js';

// 任务表只在本地。第一次请求只告诉模型怎么查，查询结果由 execute 提供。
const tasks = [
  {
    taskId: 'task-001',
    title: '整理 AI SDK 学习笔记',
    status: '进行中',
    nextAction: '把 streamText 的运行截图贴到笔记第 7 页',
  },
  {
    taskId: 'task-002',
    title: '提交差旅报销单',
    status: '待处理',
    nextAction: '把 3 张发票交到 302 室',
  },
];

const taskIdSchema = z.string().regex(/^task-\d{3}$/);

const getTask = tool({
  description: '根据任务编号查询任务标题、当前状态和下一步行动。',
  inputSchema: z.object({
    taskId: taskIdSchema.describe('从用户问题中原样提取的任务编号'),
  }),
  // SDK 校验模型生成的参数后，才会调用这个本地函数。
  execute: async ({ taskId }) => {
    const task = tasks.find(item => item.taskId === taskId);
    return task ? { found: true, ...task } : { found: false, taskId };
  },
});

await runExperiment('01 用工具查询任务', async () => {
  const taskId = process.env.TASK_ID ?? 'task-001';
  if (!taskIdSchema.safeParse(taskId).success) {
    throw new Error('TASK_ID 应为 task- 加三位数字，例如 task-002。');
  }

  const prompt = `${taskId} 进展如何？我下一步具体要做什么？`;
  const stepLimit = process.env.QUERY_ONLY === '1' ? 1 : 2;
  console.log(`用户提问：${prompt}`);
  console.log(`模型步骤上限：${stepLimit}`);

  const result = await generateText({
    model: createModel(),
    tools: { getTask },
    prompt,
    instructions:
      '先按用户给出的编号查询一次，查询前省略开场白。' +
      '查到后用一句中文说明任务、状态和下一步，保留具体数字。查不到时请用户核对编号。',

    // 默认只运行一步，包含本地工具执行。上限设为 2，模型才有机会读到返回值。
    stopWhen: isStepCount(stepLimit),
    // prepareStep 在每次模型请求前设置本步的工具选择。stepNumber 从 0 开始。
    prepareStep({ stepNumber }) {
      if (stepNumber === 0) {
        return { toolChoice: { type: 'tool', toolName: 'getTask' } };
      }
      return { toolChoice: 'none' }; // 第二步只根据查询结果回答。
    },

    // onStepEnd 在本步的本地工具执行完后触发，第二步生成回答前就能看到查询结果。
    onStepEnd(step) {
      const action = step.toolCalls.length ? '查询任务' : '生成回答';
      console.log(`\n第 ${step.stepNumber + 1} 步 · ${action}（${step.finishReason}）`);
      if (step.text) console.log(`模型文本：${step.text}`);
      for (const call of step.toolCalls) {
        console.log(`模型请求：${call.toolName}(${JSON.stringify(call.input)})`);
      }
      for (const toolResult of step.toolResults) {
        console.log('本地 execute 返回：', toolResult.output);
      }
    },
  });

  console.log(`\n共 ${result.steps.length} 个模型步骤，${result.toolCalls.length} 次工具调用。`);
  if (!result.toolResults.length) {
    throw new Error('没有收到 getTask 的返回值，请检查第一步的工具调用。');
  }
  if (stepLimit === 1) {
    console.log('查询已完成。去掉 QUERY_ONLY=1 再运行，观察模型如何使用返回值。');
  } else if (result.steps.length < 2 || !result.text.trim()) {
    throw new Error('查询已完成，但模型没有生成第二步的回答。');
  }
  printUsage(result);
});
