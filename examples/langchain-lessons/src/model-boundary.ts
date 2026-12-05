import type { BaseChatModel } from "@langchain/core/language_models/chat_models";

export function makeLangChainReview(model: BaseChatModel) {
  return async (note: string) => {
    const answer = await model.invoke([
      { role: "system", content: "根据笔记给出一个五分钟复习动作。" },
      { role: "user", content: note },
    ]);
    return answer.text;
  };
}
