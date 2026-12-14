/**
 * 实验目标
 *
 * 观察结构化结果返回后如何进行第二层业务校验。
 *
 * AI SDK 负责根据 schema 解析模型输出，应用仍然可以使用 safeParse
 * 检查业务规则，例如任务标题不能为空、优先级不能是低等。
 */
import { generateText, Output } from 'ai';
import { z } from 'zod';

import { createModel, printUsage, runExperiment } from './shared.js';

const taskSchema = z.object({
  title: z.string().min(1),
  priority: z.enum(['low', 'medium', 'high']),
  nextAction: z.string().min(1),
});

const urgentTaskSchema = taskSchema.refine(
  (task) => task.priority !== 'low',
  '这个实验要求任务优先级为 medium 或 high',
);

await runExperiment('03 结构化结果的业务校验', async () => {
  const result = await generateText({
    model: createModel(),
    output: Output.object({ schema: taskSchema }),
    prompt: '把“今天晚上提交截止日期临近的报销申请”整理成任务对象。',
  });

  // AI SDK 的 schema 只保证字段形状，下面的 refine 表达业务规则。
  const validation = urgentTaskSchema.safeParse(result.output);

  console.log('\n模型结果');
  console.log(JSON.stringify(result.output, null, 2));

  if (validation.success) {
    console.log('\n业务校验通过，可以进入高优先级任务流程。');
  } else {
    console.log('\n业务校验未通过');
    console.log(validation.error.issues);
  }

  printUsage(result);
});
