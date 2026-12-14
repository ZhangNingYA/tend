/**
 * 实验目标
 *
 * 用同一个任务对照 prompt 和 messages 两种输入形式。
 *
 * 运行后需要确认
 *
 * 两种写法都可以完成单轮任务，messages 更容易继续加入历史对话。
 */
import { generateText } from 'ai';

import { createModel, printUsage, runExperiment } from './shared.js';

await runExperiment('05 prompt 与 messages 的输入对照', async () => {
  /**
   * 这个实验使用同一个任务进行两次调用。
   *
   * prompt 是一段直接传给模型的文本，适合单轮任务。
   * messages 是带有角色的消息列表，适合表达对话历史。
   * 两次调用的模型和任务保持接近，方便观察两种输入写法的结构。
   */
  const task = '请用三点说明如何安排今天的学习任务，每点不超过十五个字。';
  const model = createModel();

  // 第一次调用使用 prompt，输入结构最简单。
  const promptResult = await generateText({
    model,
    prompt: task,
    maxOutputTokens: 120,
  });

  // 第二次调用使用 messages，把同一个任务包装成一条 user 消息。
  const messagesResult = await generateText({
    model,
    messages: [{ role: 'user', content: task }],
    maxOutputTokens: 120,
  });

  console.log('\nprompt 结果');
  console.log(promptResult.text);
  console.log(`完成原因：${promptResult.finishReason}`);
  printUsage(promptResult);

  console.log('\nmessages 结果');
  console.log(messagesResult.text);
  console.log(`完成原因：${messagesResult.finishReason}`);
  printUsage(messagesResult);

  // 这里不比较两段文本是否完全相同，因为模型生成具有随机性。
  // 实验关注的是两种输入结构，以及它们是否都能得到有效结果。
});
