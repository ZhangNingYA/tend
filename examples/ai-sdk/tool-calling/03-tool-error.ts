/**
 * 实验目标
 *
 * 让工具 execute 函数抛出错误，观察 AI SDK 如何把工具失败纳入工具结果和后续步骤。
 *
 * 这个实验不把工具错误直接当成脚本崩溃。真实 Agent 通常需要让模型知道工具失败，
 * 再决定重试、询问用户，或给出无法完成的说明。
 */
import { generateText, isStepCount, tool } from 'ai';
import { z } from 'zod';

import { createModel, printUsage, runExperiment } from './shared.js';

const failingTool = tool({
  description: '模拟一个暂时不可用的日历服务。',
  inputSchema: z.object({
    date: z.string().describe('要查询的日期'),
  }),
  execute: async ({ date }): Promise<{ error: string }> => {
    throw new Error(`日历服务暂时不可用，无法查询 ${date}`);
  },
});

await runExperiment('03 工具执行错误', async () => {
  const result = await generateText({
    model: createModel(),
    tools: { failingTool },
    stopWhen: isStepCount(3),
    // 预期错误实验不需要网络重试。重试会重复执行同一个必然失败的工具，
    // 也会让观察输出变得很慢。
    maxRetries: 0,
    prepareStep({ stepNumber }) {
      // 只要求第一步调用失败工具。工具错误返回后，后续步骤改为 auto，
      // 这样模型才有机会解释错误，而不是再次被迫调用同一个工具。
      return stepNumber === 0
        ? { toolChoice: { type: 'tool', toolName: 'failingTool' } }
        : { toolChoice: 'auto' };
    },
    prompt: '请查询 2026-12-12 的日程，并在日历不可用时告诉我发生了什么。',
  });

  console.log('\n模型最终回答');
  console.log(result.text);
  console.log('\n工具结果');
  console.log(JSON.stringify(result.toolResults, null, 2));

  // 成功工具会出现在 toolResults 中。
  // execute 抛错时，AI SDK 会把失败作为当前步骤 content 里的 tool-error
  // 交给后续模型步骤，所以这里同时打印每一步的 content 才能看到错误细节。
  console.log('\n每一步的内容（包含工具错误）');
  result.steps.forEach((step, index) => {
    console.log(`步骤 ${index + 1}`);
    console.log(JSON.stringify(step.content, null, 2));
  });

  console.log(`步骤数：${result.steps.length}`);
  console.log(`完成原因：${result.finishReason}`);
  printUsage(result);
});
