import assert from "node:assert/strict";

const note = "索引加速查询，也增加写入成本";
const responseA = { choices: [{ message: { content: "比较索引的读写代价" } }] };
const responseB = { content: [{ type: "text", text: "解释新增记录为什么更慢" }] };

// First version: application code assumes provider A's wire format.
function oldPage(raw: unknown) {
  return (raw as typeof responseA).choices[0].message.content;
}
assert.equal(oldPage(responseA), "比较索引的读写代价");
assert.throws(() => oldPage(responseB), TypeError);

type StudyModel = (input: { instruction: string; note: string }) => Promise<string>;
const adapterA: StudyModel = async (input) => {
  assert.equal(input.note, note);
  assert.match(input.instruction, /五分钟/);
  return responseA.choices[0].message.content;
};
const adapterB: StudyModel = async () => responseB.content.map((part) => part.text).join("");

function makeReview(model: StudyModel) {
  return (text: string) => model({ instruction: "给出一个五分钟复习动作", note: text });
}
const reviewWithA = makeReview(adapterA);
const reviewWithB = makeReview(adapterB);
assert.equal(await reviewWithA(note), "比较索引的读写代价");
assert.equal(await reviewWithB(note), "解释新增记录为什么更慢");
await assert.rejects(makeReview(async () => { throw new Error("timeout"); })(note), /timeout/);

console.log("old parser: rejected B; adapters: A/B passed; timeout: propagated");
