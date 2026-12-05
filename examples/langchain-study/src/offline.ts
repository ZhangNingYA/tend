import assert from "node:assert/strict";

// Set before loading the SDK: running offline tests never uploads traces.
process.env.LANGSMITH_TRACING = "false";
process.env.LANGCHAIN_TRACING_V2 = "false";
const { FakeToolCallingModel, StructuredOutputParsingError } = await import("langchain");
const { InMemoryStore } = await import("@langchain/langgraph");
const { preview, Plan } = await import("./assistant.ts");

const store = new InMemoryStore();
await store.put(["users", "learner-1"], "study", { minutes: 15 });
await store.put(["users", "learner-2"], "study", { minutes: 5 });
const preferenceBefore = JSON.stringify(await store.search(["users"]));
const valid = {
  status: "ready", title: "索引复习", minutes: 15,
  action: "解释插入记录时为何需要维护索引", citations: ["db-1"],
};
function fake(plan: object, query = "索引写入", retrieve = true) {
  return new FakeToolCallingModel({ toolCalls: [
    ...(retrieve ? [[{ name: "retrieve_notes", args: { query }, id: "lookup-1" }]] : []),
    [{ name: "ReviewPlan", args: plan, id: "plan-1" }],
  ] });
}
const base = { question: "建索引后新增记录为何变慢？", trustedUserId: "learner-1", store };
const rows: { case: string; result: string }[] = [];
async function check(name: string, action: () => void | Promise<void>) {
  await action();
  rows.push({ case: name, result: "PASS" });
}
await check("schema rejects missing field", async () => {
  assert.equal(Plan.safeParse({ status: "ready" }).success, false);
  await assert.rejects(preview({ ...base, model: fake({ status: "ready" }) }), StructuredOutputParsingError);
});
await check("retrieved citation + 15 minute preference", async () => {
  const result = await preview({ ...base, model: fake(valid) });
  assert.equal(result.plan.minutes, 15);
  assert.deepEqual(Object.keys(result.evidence), ["db-1"]);
});
await check("empty input rejected", async () => {
  await assert.rejects(preview({ ...base, question: " ", model: fake(valid) }));
});
await check("no evidence asks for context", async () => {
  const result = await preview({ ...base, question: "月球表面有什么？", model: fake({
    status: "needs_context", title: "补充资料", minutes: 0,
    action: "请补充月球笔记", citations: [],
  }, "月球表面") });
  assert.equal(result.plan.status, "needs_context");
  assert.deepEqual(result.evidence, {});
});
await check("foreign citation rejected", async () => {
  await assert.rejects(preview({ ...base, model: fake({ ...valid, citations: ["private-2"] }) }), /citation/);
});
await check("unretrieved citation rejected", async () => {
  await assert.rejects(preview({ ...base, model: fake(valid, "索引", false) }), /citation/);
});
await check("minute budget mismatch rejected", async () => {
  await assert.rejects(preview({ ...base, model: fake({ ...valid, minutes: 30 }) }), /budget/);
});
await check("other user gets own evidence + preference", async () => {
  const result = await preview({ ...base, trustedUserId: "learner-2", model: fake({
    ...valid, minutes: 5, citations: ["private-2"],
  }, "索引") });
  assert.equal(result.plan.minutes, 5);
  assert.deepEqual(Object.keys(result.evidence), ["private-2"]);
});
await check("fourth model call blocked", async () => {
  const model = new FakeToolCallingModel({ toolCalls: Array.from({ length: 4 }, (_, i) => [
    { name: "retrieve_notes", args: { query: "索引" }, id: `repeat-${i}` },
  ]) });
  await assert.rejects(preview({ ...base, model }), { name: "ModelCallLimitMiddlewareError" });
  assert.equal(model.index, 3);
});
await check("preview leaves preferences unchanged", async () => {
  assert.equal(JSON.stringify(await store.search(["users"])), preferenceBefore);
});
await check("same session updates confirmed preference", async () => {
  const { createStudySession } = await import("./session.ts");
  const model = fake(valid);
  const session = await createStudySession("learner-1", model);
  assert.equal((await session.ask("索引写入")).plan.minutes, 15);
  await session.setMinutes(20);
  model.index = 0;
  model.toolCalls = fake({ ...valid, minutes: 20 }).toolCalls;
  assert.equal((await session.ask("索引写入")).plan.minutes, 20);
  await assert.rejects(session.setMinutes(0));
});
await check("evaluation reuses a fixed dataset without network", async () => {
  const { Client } = await import("langsmith");
  const { getDataset } = await import("./dataset.ts");
  const client = new Client();
  client.createDataset = async () => { throw new Error("unexpected upload"); };
  const id = "b89125c9-1178-4425-af13-e92b11fd472b";
  assert.equal(await getDataset(client, id), id);
  await assert.rejects(getDataset(client), /LANGSMITH_DATASET_ID/);
});
console.table(rows);
