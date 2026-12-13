/**
 * 实验目标
 *
 * 学会根据 finishReason 判断模型是自然完成、达到长度限制，还是因为其他原因结束。
 *
 * 运行后需要确认
 *
 * 文本非空只能说明有文本，不能单独证明回答完整。
 */
import { generateText } from 'ai';

import { createModel, printUsage, runExperiment } from './shared.js';

await runExperiment('08 finishReason 完成原因', async () => {
  /**
   * finishReason 说明最后一次模型调用为什么结束。
   * stop 通常表示模型自然完成了回答。
   * length 表示达到 maxOutputTokens 等长度限制。
   * 真实 Provider 还可能返回 tool-calls、content-filter 等原因。
   */
  const normalResult = await generateText({
    model: createModel(),
    prompt: '用一句话说明什么是 generateText。',
    maxOutputTokens: 100,
  });

  // 使用很小的输出上限，主动制造可能被截断的情况。
  const limitedResult = await generateText({
    model: createModel(),
    prompt: '请输出八个编号短语，每个短语不超过十个字。',
    maxOutputTokens: 12,
  });

  console.log('\n正常限制');
  console.log(normalResult.text);
  console.log(`完成原因：${normalResult.finishReason}`);
  printUsage(normalResult);

  console.log('\n极小输出限制');
  console.log(limitedResult.text);
  console.log(`完成原因：${limitedResult.finishReason}`);
  printUsage(limitedResult);

  // 业务代码可以根据完成原因决定是否提示用户、重试或继续处理。
  // 只有 text 非空并不代表回答一定完整，因此需要同时检查 finishReason。
});
