import { randomUUID } from "node:crypto";
import { Client } from "langsmith";
import { evaluate } from "langsmith/evaluation";
import { awaitAllCallbacks } from "@langchain/core/callbacks/promises";
import { livePreview } from "./runtime.ts";

if (!process.env.LANGSMITH_API_KEY || !process.env.OPENAI_API_KEY || !process.env.OPENAI_MODEL) {
  throw new Error("Configure LangSmith and model credentials before evaluating");
}
const cases = [
  { question: "索引为什么会拖慢写入？", status: "ready", citations: ["db-1"] },
  { question: "建索引后新增记录为何变慢？", status: "ready", citations: ["db-1"] },
  { question: "月球表面有什么？", status: "needs_context", citations: [] },
];
const client = new Client();
type EvaluationInput = {
  outputs: Record<string, unknown>;
  referenceOutputs?: Record<string, unknown>;
};
try {
  const dataset = await client.createDataset(`tend-study-${randomUUID()}`);
  await client.createExamples({
    datasetId: dataset.id,
    inputs: cases.map(({ question }) => ({ question })),
    outputs: cases.map(({ status, citations }) => ({ status, citations })),
  });
  await evaluate(async (inputs: { question: string }) => {
    const { plan } = await livePreview(inputs.question);
    return plan;
  }, {
    data: dataset.id,
    experimentPrefix: "study-preview-v1",
    maxConcurrency: 1,
    evaluators: [
      ({ outputs, referenceOutputs }: EvaluationInput) => ({
        key: "status_match", score: outputs?.status === referenceOutputs?.status,
      }),
      ({ outputs, referenceOutputs }: EvaluationInput) => ({
        key: "citations_match", score: JSON.stringify(outputs?.citations) === JSON.stringify(referenceOutputs?.citations),
      }),
    ],
  });
} finally {
  await awaitAllCallbacks();
}
