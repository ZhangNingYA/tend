import { awaitAllCallbacks } from "@langchain/core/callbacks/promises";
import { livePreview } from "./runtime.ts";

try {
  console.log(await livePreview(process.argv[2] ?? "建索引后新增记录为何变慢？"));
} finally {
  await awaitAllCallbacks();
}
