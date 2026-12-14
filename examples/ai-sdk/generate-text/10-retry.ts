/**
 * 实验目标
 *
 * 使用不可用端口模拟网络失败，统计 maxRetries 对底层请求次数的影响。
 *
 * 运行后需要确认
 *
 * maxRetries: 2 通常对应第一次请求加两次重试，最终错误仍然需要被捕获。
 */
import { generateText } from 'ai';

import { createModel, runExpectedFailure } from './shared.js';

let requestCount = 0;

await runExpectedFailure('10 maxRetries 重试次数', async () => {
  /**
   * 这个实验把请求地址指向本机不存在的端口，模拟网络连接失败。
   * maxRetries: 2 表示第一次请求失败后最多再尝试两次。
   * 因此在本实验中，预期最多能观察到三次底层 fetch。
   */
  const countingFetch: typeof fetch = async (...args) => {
    // 每次进入 fetch 都代表 AI SDK 发起了一次底层 HTTP 请求。
    requestCount += 1;
    return fetch(...args);
  };

  await generateText({
    model: createModel({
      baseURL: 'http://127.0.0.1:1/v1',
      fetch: countingFetch,
    }),
    prompt: '这个请求应该连接失败。',
    maxRetries: 2,
  });
});

console.log(`\n观察到的底层请求次数：${requestCount}`);
console.log('请求失败后，AI SDK 会按照 maxRetries 设置决定是否继续尝试。');
