/**
 * 实验目标
 *
 * 分别观察 timeout 和 AbortController 取消请求时的错误信息。
 *
 * 运行后需要确认
 *
 * 超时是 SDK 的时间限制，主动取消是应用通过 AbortSignal 发出的控制信号。
 */
import { generateText } from 'ai';

import { createModel, runExpectedFailure } from './shared.js';

await runExpectedFailure('11 timeout 超时控制', async () => {
  /**
   * timeout 用于限制一次 generateText 调用允许持续的时间。
   * 这里使用 1 毫秒是为了稳定触发超时，正常业务应根据模型响应时间设置更合理的值。
   * maxRetries: 0 避免超时后自动再次请求。
   */
  await generateText({
    model: createModel(),
    prompt: '请写一段较长的学习计划。',
    timeout: 1,
    maxRetries: 0,
  });
});

await runExpectedFailure('11 AbortController 主动取消', async () => {
  /**
   * AbortController 可以由业务代码主动取消请求。
   * 这里先调用 abort，再传入 signal，保证实验稳定地验证取消分支。
   * 在真实界面中，可以在用户点击取消按钮时调用 controller.abort()。
   */
  const controller = new AbortController();
  controller.abort();

  await generateText({
    model: createModel(),
    prompt: '这个请求不会真正等待模型完成。',
    abortSignal: controller.signal,
    maxRetries: 0,
  });
});
