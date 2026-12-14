/**
 * 实验目标
 *
 * 固定模型和 prompt，只改变 temperature，观察模型是否支持这个参数以及输出是否变化。
 *
 * 运行后需要确认
 *
 * Provider 警告本身也是实验结果，不能忽略不支持参数的提示。
 */
import { generateText } from 'ai';

import { createModel, printUsage, runExperiment } from './shared.js';

await runExperiment('06 temperature 参数对照', async () => {
  /**
   * temperature 会影响采样时的随机程度。
   * 本实验固定模型和 prompt，只改变 temperature，减少其他变量的干扰。
   * 不同模型对 temperature 的支持范围可能不同，实际效果需要以返回结果为准。
   * 当前 gpt-6-luna 的运行结果会提示 temperature 不支持，说明该参数可能被忽略。
   * 这个提示本身也是实验结果，应记录下来并对照 Provider 文档判断。
   */
  const temperatures = [0, 0.7, 1];
  const prompt = '用三句话描述一个安静的雨天学习场景。';

  for (const temperature of temperatures) {
    // 每个温度值单独调用一次，便于把输出和参数对应起来。
    const result = await generateText({
      model: createModel(),
      prompt,
      temperature,
      maxOutputTokens: 120,
    });

    console.log(`\ntemperature = ${temperature}`);
    console.log(result.text);
    console.log(`完成原因：${result.finishReason}`);
    printUsage(result);
  }

  // 多次调用的结果可能不同，这是模型采样的正常表现。
  // 观察时重点记录表达变化、长度变化和完成原因。
});
