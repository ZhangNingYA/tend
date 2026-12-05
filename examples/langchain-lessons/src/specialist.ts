import { createAgent, tool, toolStrategy, modelCallLimitMiddleware } from "langchain";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { z } from "zod";

const Evidence = z.object({
  summary: z.string(),
  sources: z.array(z.string()),
});

export function researchTool(
  model: BaseChatModel,
  notes: { id: string; text: string }[],
) {
  const permitted = new Set(notes.map((note) => note.id));
  const expert = createAgent({
    model,
    tools: [],
    systemPrompt: "根据提供的资料提取证据。没有支持时 sources 返回空数组。",
    responseFormat: toolStrategy(Evidence, { handleError: false }),
    middleware: [modelCallLimitMiddleware({ runLimit: 3, exitBehavior: "error" })],
  });
  return tool(
    async ({ question }) => {
      const result = await expert.invoke({
        messages: [{ role: "user", content: JSON.stringify({ question, notes }) }],
      });
      const evidence = Evidence.parse(result.structuredResponse);
      if (evidence.sources.some((id) => !permitted.has(id))) {
        throw new Error("Unknown source returned by specialist");
      }
      return JSON.stringify(evidence);
    },
    {
      name: "research_notes",
      description: "交给资料专家整理当前用户笔记中的证据。",
      schema: z.object({ question: z.string().min(1) }),
    },
  );
}

// Partial integration: the caller supplies configured models and authorized notes.
export function coordinator(
  mainModel: BaseChatModel,
  researcherModel: BaseChatModel,
  authorizedNotes: { id: string; text: string }[],
) {
  return createAgent({
    model: mainModel,
    tools: [researchTool(researcherModel, authorizedNotes)],
    systemPrompt: "需要笔记证据时调用 research_notes；只有证据支持时才给复习建议。",
    middleware: [modelCallLimitMiddleware({ runLimit: 3, exitBehavior: "error" })],
  });
}
