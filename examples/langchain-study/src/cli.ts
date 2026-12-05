import { createInterface } from "node:readline";
import { stdin, stdout } from "node:process";
import { awaitAllCallbacks } from "@langchain/core/callbacks/promises";
import { liveSession } from "./runtime.ts";

const session = await liveSession();
const terminal = createInterface({ input: stdin, output: stdout, terminal: Boolean(stdin.isTTY) });
console.log("Study assistant: enter a question, /minutes 20, or /quit. Current budget: 15 min.");
try {
  for await (const line of terminal) {
    const input = line.trim();
    if (input === "/quit") break;
    if (!input) continue;
    try {
      if (input.startsWith("/minutes ")) {
        console.log("Budget:", await session.setMinutes(Number(input.slice(9))), "min");
      } else {
        console.log(JSON.stringify(await session.ask(input), null, 2));
      }
    } catch (error) {
      console.error(error instanceof Error ? error.message : "Request failed");
    }
  }
} finally {
  terminal.close();
  await awaitAllCallbacks();
}
