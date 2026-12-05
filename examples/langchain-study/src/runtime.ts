import { ChatOpenAI } from "@langchain/openai";
import { createStudySession } from "./session.ts";

export function liveSession() {
  if (!process.env.OPENAI_API_KEY || !process.env.OPENAI_MODEL) {
    throw new Error("Set OPENAI_API_KEY and OPENAI_MODEL in .env");
  }
  return createStudySession("learner-1", new ChatOpenAI({
    model: process.env.OPENAI_MODEL, timeout: 30000, maxRetries: 0,
  }));
}
export async function livePreview(question: string) {
  return (await liveSession()).ask(question);
}
