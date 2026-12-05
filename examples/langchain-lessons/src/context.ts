import assert from "node:assert/strict";
import { AIMessage, HumanMessage, ToolMessage } from "langchain";
import type { BaseMessage } from "@langchain/core/messages";

const history: BaseMessage[] = [
  new HumanMessage("查索引"),
  new AIMessage({ content: "", tool_calls: [{ name: "find_notes", args: { keyword: "索引" }, id: "call_1" }] }),
  new ToolMessage({ content: "db-1", tool_call_id: "call_1" }),
  new AIMessage("索引有写入成本"),
  new HumanMessage("再给一道题"),
];
// slice(-3) retains the result but drops its corresponding request.
assert.equal(history.slice(-3)[0].type, "tool");
function recentTurns(messages: BaseMessage[], turns: number) {
  const starts = messages.flatMap((message, index) => message.type === "human" ? [index] : []);
  const start = starts[Math.max(0, starts.length - turns)] ?? 0;
  return messages.slice(start);
}
assert.equal(recentTurns(history, 1).length, 1);
assert.equal(recentTurns(history, 2).length, 5);
console.log("last 3 messages: orphaned tool result; last 1/2 user-message groups: 1/5 messages");
