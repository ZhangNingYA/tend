/**
 * 实验目标
 *
 * 使用不存在的模型制造一次可预期的 Provider 错误，并练习捕获异常。
 *
 * 运行后需要确认
 *
 * 预期错误被捕获后，脚本仍然可以正常结束，终端会显示错误原因。
 */
import { generateText } from 'ai';

import { createModel, runExpectedFailure } from './shared.js';

await runExpectedFailure('09 捕获 Provider 调用错误', async () => {
  /**
   * 这个实验故意使用一个不存在的模型名称。
   * generateText 调用失败时会 reject，应用需要使用 try/catch 处理它。
   * maxRetries: 0 让错误尽快返回，避免错误实验产生多次无意义重试。
   */
  const result = await generateText({
    model: createModel({
      modelName: 'model-does-not-exist-for-ai-sdk-learning',
    }),
    prompt: '这次请求应该失败，请不要生成实际回答。',
    maxRetries: 0,
  });

  // 如果代码执行到这里，说明当前服务接受了这个模型名称。
  // runExpectedFailure 会把这种情况标记为实验失败，提醒我们重新检查假设。
  console.log(result.text);
});
