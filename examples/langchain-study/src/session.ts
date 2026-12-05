import { InMemoryStore } from "@langchain/langgraph";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { z } from "zod";
import { preview } from "./assistant.ts";

export async function createStudySession(userId: string, model: BaseChatModel) {
  const trustedUserId = z.string().min(1).parse(userId);
  const store = new InMemoryStore();
  async function setMinutes(value: number) {
    const minutes = z.number().int().min(1).max(30).parse(value);
    await store.put(["users", trustedUserId], "study", { minutes });
    return minutes;
  }
  await setMinutes(15);
  return {
    setMinutes,
    ask: (question: string) => preview({ question, trustedUserId, store, model }),
  };
}
