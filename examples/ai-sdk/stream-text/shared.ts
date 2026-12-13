/**
 * stream-text 实验复用 generate-text 的 Provider 配置和异常处理。
 * 这样两组实验使用同一个模型、Base URL 和环境变量，观察重点只放在结果消费方式。
 */
export {
  createModel,
  runExpectedFailure,
  runExperiment,
} from '../generate-text/shared.js';

import type { StreamTextResult } from 'ai';

/**
 * 等待流结束后打印流式调用的汇总信息。
 *
 * streamText 的 usage 和 finishReason 是 PromiseLike，因为模型可能还在生成。
 * 必须先消费 textStream 或 stream，再读取这些字段，才能得到最终值。
 */
export async function printStreamSummary(
  result: Pick<StreamTextResult<any, any, any>, 'usage' | 'finishReason'>,
): Promise<void> {
  const [usage, finishReason] = await Promise.all([
    result.usage,
    result.finishReason,
  ]);

  console.log('\n流式调用汇总');
  console.log(`完成原因：${finishReason}`);
  console.log(`输入：${usage.inputTokens ?? '未知'}`);
  console.log(`输出：${usage.outputTokens ?? '未知'}`);
  console.log(`总计：${usage.totalTokens ?? '未知'}`);
}
