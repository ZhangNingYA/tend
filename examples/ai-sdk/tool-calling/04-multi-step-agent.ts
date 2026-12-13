/**
 * 实验目标
 *
 * 使用两个工具模拟一个最小的事务 Agent：
 *
 * 1. 第一次模型调用读取任务。
 * 2. 应用把读取结果交给第二次模型调用，让它执行状态更新。
 * 3. 第三次模型调用根据更新结果生成总结。
 *
 * 这里由应用显式编排每一步，而不是把两个工具放进同一个 Responses 多步骤
 * 请求。当前兼容接口对跨工具的单请求上下文支持不稳定，显式编排更容易观察
 * 每一步的输入、工具结果和错误边界。
 */
import { generateText, isStepCount, tool } from 'ai';
import { z } from 'zod';

import { createModel, printUsage, runExperiment } from './shared.js';

// 共享状态模拟一个非常小的任务存储。
// 每次脚本启动都会重新创建它，因此实验不会修改真实数据。
const taskStore = {
  taskId: 'task-001',
  title: '整理 AI SDK 学习笔记',
  status: 'in_progress' as 'in_progress' | 'completed',
};

const getTask = tool({
  description: '读取指定任务的当前状态和标题。',
  inputSchema: z.object({
    taskId: z.string().describe('任务编号，例如 task-001'),
  }),
  execute: async ({ taskId }) => {
    if (taskId !== taskStore.taskId) {
      throw new Error(`找不到任务 ${taskId}`);
    }

    return { ...taskStore };
  },
});

const markTaskDone = tool({
  description: '把指定任务标记为已完成，并记录完成原因。',
  inputSchema: z.object({
    taskId: z.string().describe('要更新的任务编号'),
    reason: z.string().describe('完成任务的原因或依据'),
  }),
  execute: async ({ taskId, reason }) => {
    if (taskId !== taskStore.taskId) {
      throw new Error(`找不到任务 ${taskId}`);
    }

    taskStore.status = 'completed';
    return { ...taskStore, reason };
  },
});

await runExperiment('04 多工具 Agent Loop', async () => {
  // 第一步只注册读取工具，并在工具结果返回后暂停。
  // 应用可以检查结果和权限，再决定下一步允许哪个工具。
  const readResult = await generateText({
    model: createModel(),
    tools: { getTask },
    toolChoice: { type: 'tool', toolName: 'getTask' },
    stopWhen: isStepCount(1),
    maxRetries: 0,
    prompt: '请读取 task-001 的当前状态。',
  });

  console.log('\n第一步：读取任务');
  console.log(JSON.stringify(readResult.toolResults, null, 2));

  // 这里保存第一步工具真正返回的内容。
  // 后续模型调用应该使用工具结果，而不是绕过工具直接读取共享存储。
  const readContext = JSON.stringify(readResult.toolResults);

  // 第二次调用只注册更新工具。
  // prompt 中带入读取结果，真实项目中这里通常会传入经过权限过滤的数据。
  const updateResult = await generateText({
    model: createModel(),
    tools: { markTaskDone },
    toolChoice: { type: 'tool', toolName: 'markTaskDone' },
    stopWhen: isStepCount(1),
    maxRetries: 0,
    prompt: `任务读取结果是 ${readContext}。请把它标记为已完成，完成原因写为“已完成本轮 AI SDK 实验”。`,
  });

  console.log('\n第二步：更新任务');
  console.log(JSON.stringify(updateResult.toolResults, null, 2));

  // 工具执行完成后再发起普通文本请求，生成最终总结。
  const summaryResult = await generateText({
    model: createModel(),
    maxRetries: 0,
    prompt: `请用一句话总结任务 ${JSON.stringify(taskStore)} 已经完成。`,
  });

  console.log('\n第三步：生成总结');
  console.log(summaryResult.text);

  console.log('\n共享任务状态');
  console.log(JSON.stringify(taskStore, null, 2));

  console.log('\n模型调用次数：3');
  console.log('第一步完成原因：', readResult.finishReason);
  console.log('第二步完成原因：', updateResult.finishReason);
  console.log('第三步完成原因：', summaryResult.finishReason);
  console.log('\n各次调用 Token 用量');
  printUsage(readResult);
  printUsage(updateResult);
  printUsage(summaryResult);
});
