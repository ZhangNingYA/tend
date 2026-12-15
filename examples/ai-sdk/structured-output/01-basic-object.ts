/**
 * 实验目标
 *
 * 使用 Zod schema 约束模型输出为一个 TypeScript 对象。
 *
 * 运行后需要确认
 *
 * result.object 已经通过 schema 解析，可以使用类型安全的字段访问方式。
 */
import { generateText, Output } from 'ai';
import { z } from 'zod';

import { createModel, printUsage, runExperiment } from './shared.js';

const taskSchema = z.object({
  title: z.string().describe('任务标题'),
  priority: z.enum(['low', 'medium', 'high']).describe('任务优先级'),
  nextAction: z.string().describe('下一步行动'),
});

await runExperiment('01 基础结构化对象', async () => {
  /**
   * schema 同时承担两项职责。
   * 一是把结构要求发送给模型，二是校验模型返回的数据。
   */
  const result = await generateText({
    model: createModel(),
    output: Output.object({ schema: taskSchema }),
    prompt: '把“明天下午整理报销材料”整理成一个任务对象。',
    // 中转服务偶发连接中断时，多保留一次网络重试机会。
    maxRetries: 3,
  });

  // object 已经按照 taskSchema 解析，不需要手动 JSON.parse。
  console.log('\n结构化结果');
  console.log(JSON.stringify(result.output, null, 2));
  console.log(`\n标题：${result.output.title}`);
  console.log(`优先级：${result.output.priority}`);
  console.log(`下一步：${result.output.nextAction}`);
  printUsage(result);
});
