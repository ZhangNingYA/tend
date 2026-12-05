import assert from "node:assert/strict";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import type { BaseMessage } from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";
import { z } from "zod";

const Review = z.object({
  title: z.string().min(1),
  minutes: z.number().int().min(1).max(30),
  action: z.string().min(1),
});
const prompt = ChatPromptTemplate.fromMessages([
  ["system", "根据笔记提出一条复习动作，耗时为 1 至 30 分钟的整数。"],
  ["human", "{note}"],
]);
type Generate = (messages: BaseMessage[]) => Promise<unknown>;
async function makeReview(note: string, generate: Generate) {
  const input = z.string().trim().min(1).parse(note);
  const messages = await prompt.formatMessages({ note: input });
  return Review.parse(await generate(messages));
}

if (process.argv.includes("--live")) {
  if (!process.env.OPENAI_MODEL) throw new Error("Set OPENAI_MODEL");
  const output = new ChatOpenAI({ model: process.env.OPENAI_MODEL, maxRetries: 0 }).withStructuredOutput(Review);
  console.log(await makeReview("索引会增加写入成本", (messages) => output.invoke(messages)));
} else {
  const oldMinutes = (text: string) => Number(text.split("耗时：")[1]);
  assert.equal(oldMinutes("耗时：5"), 5);
  assert.equal(Number.isNaN(oldMinutes("预计需要五分钟")), true);
  const validJSON = JSON.parse('{"title":"索引","minutes":"5","action":"解释写入成本"}');
  assert.equal(Review.safeParse(validJSON).success, false);

  let calls = 0;
  const generate: Generate = async (messages) => {
    calls++;
    assert.equal(messages.at(-1)?.content, "索引会增加写入成本");
    return { title: "索引", minutes: 5, action: "解释写入成本" };
  };
  await assert.rejects(makeReview(" ", generate));
  assert.equal(calls, 0);
  assert.equal((await makeReview("索引会增加写入成本", generate)).minutes, 5);
  await assert.rejects(makeReview("笔记", async () => ({ title: "索引", action: "解释" })));
  await assert.rejects(makeReview("笔记", async () => ({ title: "索引", minutes: 0, action: "解释" })));
  console.log("text parser failed; JSON != schema; empty input made 0 calls; valid card passed");
}
