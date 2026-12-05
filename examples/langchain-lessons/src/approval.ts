import assert from "node:assert/strict";
import { createAgent, createMiddleware, FakeToolCallingModel, humanInTheLoopMiddleware, tool } from "langchain";
import { Command, MemorySaver } from "@langchain/langgraph";
import { z } from "zod";

function session(mayWrite: boolean, requestSave: boolean) {
  const saved = new Map<string, string>();
  const operationId = "op-1"; // Assigned by the trusted service for this action.
  const savePlan = tool(({ title }) => {
    if (!mayWrite) throw new Error("write denied");
    const existing = saved.get(operationId);
    if (existing !== undefined && existing !== title) throw new Error("operation conflict");
    if (!saved.has(operationId)) saved.set(operationId, title);
    return saved.get(operationId)!;
  }, {
    name: "save_plan", description: "保存已确认的复习计划。",
    schema: z.object({ title: z.string().min(1) }),
  });
  const offered: string[][] = [];
  const access = createMiddleware({
    name: "OfferAuthorizedTools",
    wrapModelCall: (request, handler) => {
      const tools = mayWrite ? request.tools : request.tools.filter((t) => t.name !== "save_plan");
      offered.push(tools.map((t) => String(t.name)));
      return handler({ ...request, tools });
    },
  });
  const model = new FakeToolCallingModel({ toolCalls: requestSave ? [
    [{ name: "save_plan", args: { title: "索引复习" }, id: "call_1" }], [],
  ] : [[]] });
  const agent = createAgent({
    model, tools: [savePlan], checkpointer: new MemorySaver(),
    middleware: [access, humanInTheLoopMiddleware({
      interruptOn: { save_plan: { allowedDecisions: ["approve", "reject"] } },
    })],
  });
  return { agent, saved, savePlan, offered };
}

const readonly = session(false, false);
await readonly.agent.invoke({ messages: [{ role: "user", content: "只看计划" }] }, {
  configurable: { thread_id: "learner-1/readonly" },
});
assert.equal(readonly.offered[0].includes("save_plan"), false);
await assert.rejects(readonly.savePlan.invoke({ title: "绕过模型直接写" }), /write denied/);
assert.equal(readonly.saved.size, 0);

for (const decision of ["reject", "approve"] as const) {
  const current = session(true, true);
  const config = { configurable: { thread_id: `learner-1/${decision}` } };
  const paused = await current.agent.invoke({ messages: [{ role: "user", content: "保存计划" }] }, config);
  assert.equal(paused.__interrupt__?.length, 1);
  assert.equal(current.saved.size, 0);
  const response = decision === "approve" ? { type: "approve" as const }
    : { type: "reject" as const, message: "本次只预览" };
  await current.agent.invoke(new Command({ resume: { decisions: [response] } }), config);
  assert.equal(current.saved.size, decision === "approve" ? 1 : 0);
  if (decision === "approve") {
    await current.savePlan.invoke({ title: "索引复习" });
    assert.equal(current.saved.size, 1);
    await assert.rejects(current.savePlan.invoke({ title: "另一份计划" }), /operation conflict/);
  }
  console.log({ decision, saved: current.saved.size });
}
console.log("readonly denied; duplicate operation reused; conflicting retry rejected");
