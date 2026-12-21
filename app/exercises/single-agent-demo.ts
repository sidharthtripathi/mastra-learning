import { Agent } from "@mastra/core/agent";
import { question } from "./sales-question.ts";

const analyst = new Agent({
  id: "solo-analyst",
  name: "Solo analyst",
  model: "deepseek/deepseek-v4-flash",
  instructions: `Compare Mumbai with the arithmetic mean of the other three cities.
    Give one concise conclusion with a number and a limitation about causation.`,
});

const start = performance.now();
const reply = await analyst.generate(question, { maxSteps: 1 });
const elapsedMs = Math.round(performance.now() - start);

console.log(reply.text);
console.log({
  steps: reply.steps.length,
  tokens: reply.totalUsage.totalTokens,
  elapsedMs,
});
