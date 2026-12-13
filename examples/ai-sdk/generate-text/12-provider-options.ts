/**
 * 实验目标
 *
 * 通过 providerOptions 传递 OpenAI Responses API 的专属参数。
 *
 * 运行后需要确认
 *
 * 通用参数和 Provider 专属参数使用不同的配置层级。
 */
import { generateText } from 'ai';

import { createModel, printUsage, runExperiment } from './shared.js';

await runExperiment('12 providerOptions Provider 专属参数', async () => {
  /**
   * AI SDK 的通用参数可以跨 Provider 使用。
   * providerOptions 用于传递当前 Provider 才理解的参数。
   * 这里使用 OpenAI Responses API 的 reasoningEffort，要求 wire API 为 responses。
   */
  if ((process.env.OPENAI_WIRE_API ?? 'responses') !== 'responses') {
    throw new Error('本实验需要 OPENAI_WIRE_API=responses。');
  }

  const result = await generateText({
    model: createModel(),
    prompt: '用三点解释 Provider 专属参数为什么不能完全统一。',
    providerOptions: {
      openai: {
        // low 只是本实验的观察值，具体可用值取决于 Provider 和模型。
        reasoningEffort: 'low',
      },
    },
    maxOutputTokens: 160,
  });

  console.log('\n模型输出');
  console.log(result.text);
  console.log(`完成原因：${result.finishReason}`);
  printUsage(result);
});
