/**
 * 实验目标
 *
 * 观察 system 指令和生成参数如何影响一次调用。
 *
 * 运行后需要确认
 *
 * 1. system 会参与模型上下文。
 * 2. maxOutputTokens 是输出上限设置。
 * 3. 当前模型是否接受 temperature，需要查看终端警告。
 */
import { generateText } from 'ai';

import { createModel, printUsage, runExperiment } from './shared.js';

await runExperiment('02 system 指令与生成参数', async () => {
  /**
   * system 用来描述角色、目标和输出规则。
   * prompt 是本轮用户任务。
   * temperature 控制采样随机性，具体支持范围由模型决定。
   * maxOutputTokens 限制模型本次最多生成多少 token。
   * 当前配置的 gpt-6-luna 是 reasoning model，可能对 temperature 输出不支持警告。
     * 保留这个参数是为了让实验观察 Provider 如何报告模型能力差异。
   */
  const result = await generateText({
    model: createModel(),
    system: '你是一名 资深教师。回答使用简短的中文，并给出一个代码概念。',
    prompt: '解释 generateText 和 streamText 的区别。',
    temperature: 0.2,
    maxOutputTokens: 180,
  });

  // 只打印文本，便于把本次实验与其他实验的结果进行比较。
  console.log('\n模型输出');
  console.log(result.text);
  printUsage(result);
});
