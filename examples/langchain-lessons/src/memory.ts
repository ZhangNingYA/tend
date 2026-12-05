import assert from "node:assert/strict";
import { createAgent, createMiddleware, FakeToolCallingModel } from "langchain";
import { InMemoryStore, MemorySaver } from "@langchain/langgraph";
import { z } from "zod";

const input = (content: string) => ({ messages: [{ role: "user" as const, content }] });
const stateless = createAgent({ model: new FakeToolCallingModel(), tools: [] });
await stateless.invoke(input("请复习数据库索引"));
const lost = await stateless.invoke(input("我刚才那份呢"));
assert.equal(lost.messages.filter((m) => m.type === "human").length, 1);

const store = new InMemoryStore();
const checkpointer = new MemorySaver();
async function setPreference(userId: string, minutes: number) {
  // Explicit confirmed setting, not automatic extraction from conversation.
  await store.put([userId, "preferences"], "review", {
    minutes: z.number().int().min(1).max(30).parse(minutes),
  });
}
const observedBudgets: number[] = [];
function forUser(userId: string) {
  return createAgent({
    model: new FakeToolCallingModel(), tools: [], checkpointer,
    middleware: [createMiddleware({
      name: "CurrentStudyBudget",
      wrapModelCall: async (request, handler) => {
        const record = await store.get([userId, "preferences"], "review");
        const minutes = Number(record?.value.minutes ?? 5);
        observedBudgets.push(minutes);
        return handler({ ...request, systemPrompt: `本轮使用当前设置：${minutes} 分钟。` });
      },
    })],
  });
}
const learner = forUser("learner-1");
const today = { configurable: { thread_id: "learner-1/today" } };
await setPreference("learner-1", 15);
await learner.invoke(input("请复习数据库索引"), today);
const followUp = await learner.invoke(input("我刚才那份呢"), today);
const tomorrow = await learner.invoke(input("安排新的复习"), {
  configurable: { thread_id: "learner-1/tomorrow" },
});
const other = await forUser("learner-2").invoke(input("安排新的复习"), {
  configurable: { thread_id: "learner-2/today" },
});
const count = (result: typeof followUp) => result.messages.filter((m) => m.type === "human").length;
assert.deepEqual([count(followUp), count(tomorrow), count(other)], [2, 1, 1]);
assert.deepEqual(observedBudgets, [15, 15, 15, 5]);
await setPreference("learner-1", 20);
await learner.invoke(input("按新设置安排"), today);
assert.equal(observedBudgets.at(-1), 20);
assert.equal(followUp.messages.filter((m) => m.type === "human").some((m) => String(m.content).includes("15")), false);
console.log("without checkpoint: 1; same/new/other: 2/1/1; current preference: 15 -> 20");
