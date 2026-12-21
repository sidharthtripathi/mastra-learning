import { createScorer } from "@mastra/core/evals";
import { z } from "zod";

// One offline evaluation of two fixed claims using a live judge model.
const judge = createScorer({
  id: "index-paraphrase",
  description: "Check whether each claim is supported by the supplied note.",
  type: {
    input: z.string(),
    output: z.object({ a: z.string(), b: z.string() }),
  },
  judge: {
    model: "deepseek/deepseek-v4-flash",
    instructions: "Judge each claim independently using only the source. Accept faithful paraphrases. Reject unsupported changes to the scope or certainty of a claim.",
  },
}).analyze({
  description: "Check support for each claim.",
  outputSchema: z.object({ aSupported: z.boolean(), bSupported: z.boolean() }),
  createPrompt: ({ run }) => JSON.stringify({ source: run.input, claims: run.output }),
}).generateScore(({ results }) => {
  const { aSupported, bSupported } = results.analyzeStepResult;
  return (Number(aSupported) + Number(bSupported)) / 2;
});

const input = "Indexes can speed up reads.";
const output = {
  a: "Database indexes may improve the performance of data retrieval.",
  b: "Database indexes always improve the performance of data retrieval.",
};
const result = await judge.run({ input, output });
console.log("Exact matches", { a: input === output.a, b: input === output.b });
console.log("Judge", result.analyzeStepResult, "Fraction supported", result.score);
