import { createMiddleware } from "langchain";
import { ChatOpenAI } from "@langchain/openai";

export function chooseStudyModel(task: "lookup" | "synthesis") {
  const modelName = task === "synthesis"
    ? process.env.STUDY_SYNTHESIS_MODEL
    : process.env.STUDY_BASE_MODEL;
  if (!modelName) throw new Error("Configure the selected study model");
  const selectedModel = new ChatOpenAI({ model: modelName });
  return createMiddleware({
    name: "ChooseStudyModel",
    wrapModelCall: (request, handler) => handler({ ...request, model: selectedModel }),
  });
}
