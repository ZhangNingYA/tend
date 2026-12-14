/**
 * 实验目标
 *
 * 定义一个带 Zod 输入 schema 和 execute 函数的工具，让模型调用它获取任务数据。
 *
 * 运行后需要确认
 *
 * 1. 模型生成工具参数。
 * 2. AI SDK 校验参数并执行本地函数。
 * 3. 工具结果返回模型后，模型继续生成最终回答。
 */
import { generateText, isStepCount, tool } from 'ai';
import { z } from 'zod';

import { createModel, printUsage, runExperiment } from './shared.js';

const getTask = tool({
  description: '根据任务编号查询个人事务管理 Agent 中保存的任务。',
  inputSchema: z.object({
    taskId: z.string().describe('任务编号，例如 task-001'),
  }),
  execute: async ({ taskId }) => {
    // 这里使用内存数据模拟数据库，避免实验依赖其他服务。
    return {
      taskId,
      title: '整理 AI SDK 学习笔记',
      status: 'in_progress',
      nextAction: '完成 streamText 实验并记录结果',
    };
  },
});

await runExperiment('01 基础工具调用', async () => {
  const result = await generateText({
    model: createModel(),
    tools: { getTask },
    // 工具调用后还需要允许模型执行下一步生成最终文本。
    stopWhen: isStepCount(3),
    prepareStep({ stepNumber }) {
      // toolChoice 会应用到当前这一次模型请求。
      // 如果把 required 放在 generateText 顶层，它也会应用到工具结果之后的
      // 下一次请求，模型明明已经应该输出普通文本，却仍被要求再次调用工具。
      // 因此这里只在第 0 步强制调用工具，后续步骤恢复 auto。
      if (stepNumber === 0) {
        return { toolChoice: { type: 'tool', toolName: 'getTask' } };
      }

      return { toolChoice: 'auto' };
    },
    prompt: '请查询 task-001 的任务状态，并用一句话告诉我下一步行动。',
  });

  console.log('\n模型最终回答');
  console.log(result.text);

  console.log('\n工具调用');
  console.log(JSON.stringify(result.toolCalls, null, 2));

  console.log('\n工具结果');
  console.log(JSON.stringify(result.toolResults, null, 2));
  console.log(`步骤数：${result.steps.length}`);
  console.log(`完成原因：${result.finishReason}`);
  printUsage(result);
});
