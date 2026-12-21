import { notesAgent as agent } from "../src/notes-assistant.ts";
import { z } from "zod";

const answerSchema = z.object({
  answer: z.string().trim().min(1),
  sourceIds: z
    .array(z.string())
    .refine(arr => arr.some(s => s.trim() !== ""), "Need at least one nonblank string")
});

const result = await agent.generate("What trade-off do the notes describe for indexes? Search for 'indexes'.", {
  maxSteps: 3,
  structuredOutput: { schema: answerSchema, jsonPromptInjection: "auto" },
});

for (const [index, step] of result.steps.entries()) {
  console.dir({ step: index + 1, calls: step.toolCalls, results: step.toolResults }, { depth: 5 });
}
console.log(result.object);
