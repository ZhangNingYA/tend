import assert from "node:assert/strict";
import { ChatOpenAI } from "@langchain/openai";

type Preview = { status: "pending" | "complete" | "failed"; text: string };
async function consume(chunks: AsyncIterable<string>, show: (state: Preview) => void) {
  let text = "";
  show({ status: "pending", text });
  try {
    for await (const chunk of chunks) {
      text += chunk;
      show({ status: "pending", text });
    }
    show({ status: "complete", text });
  } catch (error) {
    show({ status: "failed", text });
    throw error;
  }
}
async function* fixedChunks(fail = false) {
  yield "索引会";
  if (fail) throw new Error("connection lost");
  yield "增加写入成本";
}
if (process.argv.includes("--live")) {
  if (!process.env.OPENAI_MODEL) throw new Error("Set OPENAI_MODEL");
  const model = new ChatOpenAI({ model: process.env.OPENAI_MODEL, maxRetries: 0 });
  async function* textChunks() {
    for await (const chunk of await model.stream("一句话解释索引的写入成本")) yield chunk.text;
  }
  await consume(textChunks(), console.log);
} else {
  const frames: Preview[] = [];
  await consume(fixedChunks(), (frame) => frames.push(frame));
  assert.deepEqual(frames.at(-1), { status: "complete", text: "索引会增加写入成本" });
  const failed: Preview[] = [];
  await assert.rejects(consume(fixedChunks(true), (frame) => failed.push(frame)), /connection lost/);
  assert.deepEqual(failed.at(-1), { status: "failed", text: "索引会" });
  console.log("stream: partial text retained; complete and failed states distinguished");
}
