import { mastra } from "../src/mastra/index.ts";

const controller = new AbortController();
const agent = mastra.getAgent("notesAgent");
const stream = await agent.stream(
  "Search for 'indexes' and explain the trade-off in one sentence with note IDs.",
  { maxSteps: 3, abortSignal: controller.signal },
);

for await (const chunk of stream.fullStream) {
  if (chunk.type === "tool-call") {
    console.log("searching your notes");
  }
  if (chunk.type === "tool-result") {
    console.log("search completed");
    // TODO: Request cancellation here.
    controller.abort()
  }

  if (chunk.type === "text-delta") {
    process.stdout.write(chunk.payload.text);
  }
  if (chunk.type === "abort") {
    console.log("Received abort event");
  }
  if (chunk.type === "error") {
    throw new Error("The agent stream failed.");
  }
}

if (!controller.signal.aborted) {
  console.log("\nFinal answer:", await stream.text);
}
