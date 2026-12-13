/**
 * 实验目标
 *
 * 用最少的参数完成一次文本生成，建立 model、prompt、result.text 三者之间的关系。
 *
 * 运行后需要确认
 *
 * 1. 请求能够成功返回。
 * 2. result.text 包含完整文本。
 * 3. usage 能够提供本次调用的 token 用量。
 */
import { generateText } from 'ai';

// 这里写 .js 是 ESM 项目的常见写法。
// TypeScript 会把它解析到源码中的 shared.ts，编译后的文件也会继续引用 shared.js。
// 直接写 .ts 需要额外打开 allowImportingTsExtensions，且不适合编译后的 Node.js 代码。
import { createModel, printUsage, runExperiment } from './shared.js';

await runExperiment('01 基础文本生成', async () => {
  /**
   * prompt 是单轮文本输入。
   * model 是 Provider 创建的模型实例。
   * generateText 会等待模型调用结束，再返回完整结果对象。
   */
  const result = await generateText({
    model: createModel(),
    prompt: '用一句话解释什么是 AI SDK。',
  });

  // result.text 是本次调用生成的完整文本。
  console.log('\n模型输出');
  console.log(result.text);

  // usage 由 Provider 返回，用于观察本次调用的 token 消耗。
  printUsage(result);
});
