import { Agent } from "@mastra/core/agent";
import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
import { question } from "./sales-question.ts";

const model = "deepseek/deepseek-v4-flash";
const answer = z.string().trim().min(1);
const elapsed = () => Math.round(performance.now() - start);

// Each step gets the same question and has its own agent with no shared memory.
function reviewer<Id extends string>(id: Id, instructions: string) {
  const agent = new Agent({ id, name: id, model, instructions });
  return createStep({
    id,
    inputSchema: z.string(),
    outputSchema: answer,
    execute: async ({ inputData }) => {
      console.log(elapsed(), "ms start", id);
      const reply = await agent.generate(inputData, { maxSteps: 1 });
      console.log(elapsed(), "ms finish", id, reply.totalUsage.totalTokens, "tokens", reply.text);
      return reply.text;
    },
  });
}

const analyst = reviewer("analyst",
  "Answer in one sentence. Compare Mumbai with the arithmetic mean of the other cities.");
const skeptic = reviewer("skeptic",
  "Answer in one sentence. Focus on what the evidence cannot establish about causation.");

const editor = new Agent({
  id: "editor", name: "Editor", model,
  instructions: "Use the data to check both reviews. Give one concise conclusion with a number and a limitation.",
});
const combine = createStep({
  id: "combine",
  inputSchema: z.object({ analyst: answer, skeptic: answer }),
  outputSchema: answer,
  execute: async ({ inputData }) => {
    console.log(elapsed(), "ms start editor");
    const reply = await editor.generate(
      `${question}\nAnalyst: ${inputData.analyst}\nSkeptic: ${inputData.skeptic}`,
      { maxSteps: 1 },
    );
    console.log(elapsed(), "ms finish editor", reply.totalUsage.totalTokens, "tokens");
    return reply.text;
  },
});

const council = createWorkflow({
  id: "sales-council",
  inputSchema: z.string(),
  outputSchema: answer,
})
  .parallel([analyst, skeptic])
  .then(combine)
  .commit();

const run = await council.createRun();
const start = performance.now();
const result = await run.start({ inputData: question });
if (result.status !== "success") throw new Error(`Council ended with status ${result.status}`);
console.log("Conclusion", result.result);
