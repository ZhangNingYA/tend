import { Client } from "langsmith";
import { z } from "zod";

export const CASES = [
  { question: "索引为什么会拖慢写入？", status: "ready", citations: ["db-1"] },
  { question: "建索引后新增记录为何变慢？", status: "ready", citations: ["db-1"] },
  { question: "月球表面有什么？", status: "needs_context", citations: [] },
];
export async function getDataset(client: Client, datasetId?: string, initialize = false) {
  if (datasetId) return z.uuid().parse(datasetId);
  if (!initialize) throw new Error("Set LANGSMITH_DATASET_ID, or explicitly run npm run dataset:init once");
  const dataset = await client.createDataset("tend-study-v2-" + Date.now());
  await client.createExamples({
    datasetId: dataset.id,
    inputs: CASES.map(({ question }) => ({ question })),
    outputs: CASES.map(({ status, citations }) => ({ status, citations })),
  });
  console.log("Add to .env for all future comparisons: LANGSMITH_DATASET_ID=" + dataset.id);
  return dataset.id;
}
