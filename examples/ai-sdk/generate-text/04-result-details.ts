/**
 * 实验目标
 *
 * 查看文本之外的结果字段，为日志、成本统计和后续错误处理准备信息。
 *
 * 运行后需要确认
 *
 * result.text、finishReason、response、steps 和 usage 分别代表什么。
 */
import { generateText } from 'ai';

import { createModel, printUsage, runExperiment } from './shared.js';

await runExperiment('04 查看 generateText 返回值', async () => {
  /**
   * result.text 是最常用的文本结果。
   * finishReason 表示模型为什么停止生成。
   * response 保存最后一次模型响应的元数据。
   * steps 保存本次调用产生的步骤，后续工具调用实验会看到多个步骤。
   * usage 用于记录输入、输出和总 token 数。
   */
  const result = await generateText({
    model: createModel(),
    prompt: '用三点列出设计个人事务管理 Agent 时需要关注的内容。',
    maxOutputTokens: 220,
  });

  console.log('\n模型输出');
  console.log(result.text);

  console.log('\n执行信息');
  console.log(`完成原因：${result.finishReason}`);
  console.log(`模型：${result.response.modelId}`);
  console.log(`响应时间：${result.response.timestamp.toISOString()}`);
  console.log(`步骤数：${result.steps.length}`);
  printUsage(result);
});
