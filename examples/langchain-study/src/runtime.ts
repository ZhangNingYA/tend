import { ChatOpenAI } from "@langchain/openai";
import { InMemoryStore } from "@langchain/langgraph";
import { preview } from "./assistant.ts";

export async function livePreview(question: string) {
  if (!process.env.OPENAI_API_KEY || !process.env.OPENAI_MODEL) {
    throw new Error("Set OPENAI_API_KEY and OPENAI_MODEL in .env");
  }
  const store = new InMemoryStore();
  await store.put(["users", "learner-1"], "study", { minutes: 15 });
  return preview({
    question, trustedUserId: "learner-1", store,
    model: new ChatOpenAI({
      model: process.env.OPENAI_MODEL, timeout: 30000, maxRetries: 0,
    }),
  });
}
