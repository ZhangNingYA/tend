/**
 * 实验目标
 *
 * 使用 messages 表达一段多轮对话，并观察 user、assistant 消息如何共同构成上下文。
 *
 * 运行后需要确认
 *
 * 模型会根据前面的 assistant 内容理解最后一条 user 追问。
 */
import { generateText } from 'ai';

import { createModel, printUsage, runExperiment } from './shared.js';

await runExperiment('03 使用 messages 表达上下文', async () => {
  /**
   * prompt 适合一次性的单轮输入。
   * messages 适合明确表达多轮对话，每条消息都有 role 和 content。
   * 这里故意放入上一轮 assistant 回复，观察模型如何利用上下文回答追问。
   */
  const result = await generateText({
    model: createModel(),
    // prompt 和 messages 不能同时传入。
    // messages 更适合需要保留角色和历史关系的多轮对话。
    messages: [
      {
        role: 'user',
        content: '我正在学习 AI SDK 的文本生成。',
      },
      {
        role: 'assistant',
        content: '可以先从 generateText 开始，它会等待完整结果。',
      },
      {
        role: 'user',
        content: '那我应该如何判断一次调用是否成功完成？',
      },
    ],
  });

  console.log('\n模型输出');
  console.log(result.text);

  // 多轮消息通常会增加输入 token，可以通过这里的用量观察变化。
  printUsage(result);
});
