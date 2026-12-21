import { Agent } from "@mastra/core/agent";

const prompt = "Why do databases use indexes?";
const variants = {
  A: "Answer in one sentence.",
  B: "Answer the query in two bullet points only, nothing more and nothing less, covering both benefit and disadvantage using one bullet point for each",
};

if (!variants.B.trim()) throw new Error("Fill in variant B before running.");

const assistant = new Agent({
  id: "research-assistant",
  name: "Research Assistant",
  model: "deepseek/deepseek-v4-flash",
  instructions: variants.A,
});

for (const [label, instructions] of Object.entries(variants)) {
  const result = await assistant.generate(prompt, { instructions, maxSteps: 1 });
  console.log(label, result.text);
  console.log({ steps: result.steps.length, usage: result.usage });
}
