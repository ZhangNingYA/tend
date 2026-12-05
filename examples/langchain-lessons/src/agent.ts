import assert from "node:assert/strict";
import { createAgent, FakeToolCallingModel, tool, AIMessage, ToolMessage } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { z } from "zod";

const notes = [{ id: "db-1", title: "数据库索引", text: "索引加速查询，同时提高写入成本" }];
const executed: string[] = [];
const findNotes = tool(({ keyword }) => {
  executed.push(keyword);
  return JSON.stringify(notes.filter((note) => note.title.includes(keyword)));
}, {
  name: "find_notes",
  description: "按关键词查当前用户笔记标题；未命中返回空数组，可换更短关键词。",
  schema: z.object({ keyword: z.string().trim().min(1) }),
});
const input = { messages: [{ role: "user" as const, content: "根据数据库笔记，给我一个五分钟复习题" }] };

if (process.argv.includes("--live")) {
  if (!process.env.OPENAI_MODEL) throw new Error("Set OPENAI_MODEL");
  const agent = createAgent({
    model: new ChatOpenAI({ model: process.env.OPENAI_MODEL }), tools: [findNotes],
    systemPrompt: "先查个人笔记；最多尝试两种关键词。没有证据时请用户补充，不编造来源。",
  });
  const result = await agent.invoke(input, { recursionLimit: 20 });
  for (const message of result.messages) console.log(message.toDict());
} else {
  for (const keywords of [["数据库"], ["新增记录", "数据库"]]) {
    executed.length = 0;
    const scripted = keywords.map((keyword, i) => [{
      name: "find_notes", args: { keyword }, id: `call_${i + 1}`,
    }]);
    const agent = createAgent({
      model: new FakeToolCallingModel({ toolCalls: [...scripted, []] }), tools: [findNotes],
    });
    const result = await agent.invoke(input, { recursionLimit: 20 });
    const tools = result.messages.filter(ToolMessage.isInstance);
    const models = result.messages.filter(AIMessage.isInstance);
    assert.deepEqual(executed, keywords);
    assert.equal(models.length, keywords.length + 1);
    assert.deepEqual(tools.map((message) => message.tool_call_id), keywords.map((_, i) => `call_${i + 1}`));
    if (keywords.length === 2) assert.equal(tools[0].content, "[]");
    assert.match(String(tools.at(-1)?.content), /db-1/);
    // The fake model echoes accumulated input: evidence reached the second/third call.
    assert.match(String(result.messages.at(-1)?.content), /db-1/);
    console.log({ keywords, toolCalls: tools.length, modelCalls: models.length, source: "db-1" });
  }
}
