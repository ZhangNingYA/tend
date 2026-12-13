/**
 * 实验目标
 *
 * 观察数组字段、枚举字段和最小数量约束。
 *
 * 运行后需要确认
 *
 * 模型返回的每一项都符合同一个结构，priority 只能是 schema 中允许的值。
 */
import { generateText, Output } from 'ai';
import { z } from 'zod';

import { createModel, printUsage, runExperiment } from './shared.js';

const planSchema = z.object({
  goal: z.string(),
  tasks: z.array(z.object({
    title: z.string(),
    priority: z.enum(['low', 'medium', 'high']),
  })).min(3).max(3),
});

await runExperiment('02 数组和枚举字段', async () => {
  const result = await generateText({
    model: createModel(),
    output: Output.object({ schema: planSchema }),
    prompt: '为“完成 AI SDK 基础学习”制定三个任务，并为每个任务设置优先级。',
  });

  console.log('\n学习计划');
  console.log(`目标：${result.output.goal}`);

  result.output.tasks.forEach((task, index) => {
    console.log(`${index + 1}. ${task.title} [${task.priority}]`);
  });

  // schema 校验成功后，数组元素和枚举字段都有明确的 TypeScript 类型。
  printUsage(result);
});
