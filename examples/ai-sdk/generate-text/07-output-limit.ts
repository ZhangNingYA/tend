/**
 * 实验目标
 *
 * 比较不同 maxOutputTokens 的请求结果，并检查模型是否真的执行了长度限制。
 *
 * 运行后需要确认
 *
 * 请求参数、可见文本长度和 finishReason 需要一起观察。
 */
import { generateText } from 'ai';

import { createModel, printUsage, runExperiment } from './shared.js';

await runExperiment('07 maxOutputTokens 输出长度限制', async () => {
  /**
   * maxOutputTokens 控制模型最多生成多少输出 token。
   * 限制较小时，文本可能在任务完成前被截断。
   * 截断时通常可以通过 finishReason === 'length' 识别。
   */
  const limits = [1, 5, 20];
  // 使用短任务控制实验成本，避免模型因为详细提示生成大量解释文本。
  const prompt = '请只回答：任务已完成。';

  for (const maxOutputTokens of limits) {
    // 使用相同任务，只改变输出上限。
    const result = await generateText({
      model: createModel(),
      prompt,
      maxOutputTokens,
    });

    console.log(`\nmaxOutputTokens = ${maxOutputTokens}`);
    console.log(result.text);
    console.log(`完成原因：${result.finishReason}`);
    console.log(`文本字符数：${result.text.length}`);
    printUsage(result);
  }
});
