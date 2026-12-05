import assert from "node:assert/strict";
import { Annotation, END, START, StateGraph } from "@langchain/langgraph";

type Evidence = { source: string; text: string };
type Draft = { action: string; source: string };
const State = Annotation.Root({
  query: Annotation<string>(), evidence: Annotation<Evidence[]>(),
  draft: Annotation<Draft>(), answer: Annotation<string>(),
  path: Annotation<string[]>({ reducer: (left, right) => left.concat(right), default: () => [] }),
});
function workflow(retrieve: (query: string) => Evidence[], draft: (evidence: Evidence[]) => Draft) {
  return new StateGraph(State)
    .addNode("retrieve", (s) => ({ evidence: retrieve(s.query), path: ["retrieve"] }))
    .addNode("draft_plan", (s) => ({ draft: draft(s.evidence), path: ["draft_plan"] }))
    .addNode("verify", (s) => ({
      answer: s.evidence.some((item) => item.source === s.draft.source)
        ? s.draft.action + " [" + s.draft.source + "]" : "引用未通过核查",
      path: ["verify"],
    }))
    .addNode("clarify", () => ({ answer: "没有找到笔记，请提供更多关键词。", path: ["clarify"] }))
    .addEdge(START, "retrieve")
    .addConditionalEdges("retrieve", (s) => s.evidence.length ? "draft_plan" : "clarify", ["draft_plan", "clarify"])
    .addEdge("draft_plan", "verify").addEdge("verify", END).addEdge("clarify", END).compile();
}
const retrieve = (query: string) => query.includes("索引")
  ? [{ source: "db-1", text: "索引加速查询，也增加写入成本。" }] : [];
const normal = workflow(retrieve, ([note]) => ({ action: note.text, source: note.source }));
const invalid = workflow(retrieve, () => ({ action: "任意答案", source: "missing" }));
const hit = await normal.invoke({ query: "解释索引" });
const miss = await normal.invoke({ query: "查缓存" });
const bad = await invalid.invoke({ query: "解释索引" });
assert.deepEqual(hit.path, ["retrieve", "draft_plan", "verify"]);
assert.deepEqual(miss.path, ["retrieve", "clarify"]);
assert.match(hit.answer, /\[db-1\]/);
assert.match(miss.answer, /没有找到笔记/);
assert.match(bad.answer, /未通过/);
for (const [name, result] of Object.entries({ hit, miss, bad })) console.log(name, result.path, result.answer);
