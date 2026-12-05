import { Client } from "langsmith";
import { evaluate } from "langsmith/evaluation";
import { awaitAllCallbacks } from "@langchain/core/callbacks/promises";
import { getDataset } from "./dataset.ts";
import { livePreview } from "./runtime.ts";

if (!process.env.LANGSMITH_API_KEY) throw new Error("Configure LANGSMITH_API_KEY");
const initialize = process.argv.includes("--init");
if (!initialize && (!process.env.OPENAI_API_KEY || !process.env.OPENAI_MODEL)) {
  throw new Error("Configure model credentials before evaluating");
}
type EvaluationInput = {
  outputs: Record<string, unknown>;
  referenceOutputs?: Record<string, unknown>;
};
try {
  const datasetId = await getDataset(new Client(), process.env.LANGSMITH_DATASET_ID, initialize);
  if (!initialize) {
    await evaluate(async (inputs: { question: string }) => {
      const { plan } = await livePreview(inputs.question);
      return plan;
    }, {
      data: datasetId,
      experimentPrefix: process.env.STUDY_EXPERIMENT ?? "study-preview-v2",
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
  }
} finally {
  await awaitAllCallbacks();
}
