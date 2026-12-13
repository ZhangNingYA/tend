/**
 * 实验目标
 *
 * 验证流式请求也可以使用 timeout 和 AbortController 控制生命周期。
 *
 * 运行后需要确认
 *
 * 流式输出开始后被取消，最终状态 Promise 会以错误结束，应用需要记录中断原因。
 */
import { streamText } from 'ai';

import {
  createModel,
  runExpectedFailure,
} from './shared.js';

await runExpectedFailure('04 流式请求超时', async () => {
  /**
   * 1 毫秒用于稳定触发实验错误。
   * 正常应用应该根据 Provider 延迟设置合理的 timeout。
   */
  const result = streamText({
    model: createModel(),
    prompt: '请写一段较长的学习计划。',
    timeout: 1,
    maxRetries: 0,
  });

  for await (const _textDelta of result.textStream) {
    // 这里不需要输出内容，实验关注超时错误。
  }

  // textStream 可能在错误事件后结束，最终结果 Promise 才会暴露超时原因。
  await result.text;
});

await runExpectedFailure('04 流式请求主动取消', async () => {
  const controller = new AbortController();

  // 预先取消可以稳定验证 signal 被 SDK 识别。
  controller.abort();

  const result = streamText({
    model: createModel(),
    prompt: '这个请求会被 AbortController 取消。',
    abortSignal: controller.signal,
    maxRetries: 0,
  });

  for await (const _textDelta of result.textStream) {
    // 预期不会收到文本片段。
  }

  // 主动取消同样需要读取最终结果，才能观察 rejected Promise。
  await result.text;
});
