import { Agent } from "@mastra/core/agent";
import { question } from "./sales-question.ts";

const model = "deepseek/deepseek-v4-flash";

const researcher = new Agent({
  id: "researcher",
  name: "Researcher",
  model,
  description: "Proposes a local explanation for Mumbai's sales change.",
  instructions: "Use only the Mumbai facts. Give one plausible hypothesis in one sentence.",
});

const verifier = new Agent({
  id: "verifier",
  name: "Verifier",
  model,
  description: "Checks whether a local hypothesis explains the other cities.",
  instructions: `Compare Mumbai with the average change in the other three cities.
    In two sentences, state what the evidence supports and what remains uncertain.`,
});

const supervisor = new Agent({
  id: "supervisor",
  name: "Supervisor",
  model,
  agents: { researcher, verifier },
  instructions: `Call researcher once for a Mumbai hypothesis. Wait for its answer.
    Then call verifier once, including that hypothesis in your prompt.
    Both agents receive the original question. Use both replies to answer in one sentence.`,
});

const report = await supervisor.generate(question, {
  maxSteps: 3,
  delegation: {
    // Forward only the original user question alongside each new assignment.
    messageFilter: ({ messages }) => messages.filter(m => m.role === "user").slice(0, 1),
    onDelegationStart: ({ primitiveId, prompt }) => {
      console.log("To", primitiveId, prompt);
      return { proceed: true, modifiedMaxSteps: 1 };
    },
    onDelegationComplete: ({ primitiveId, success, result }) => {
      console.log("From", primitiveId, { success, text: result.text, usage: result.usage });
    },
  },
});

console.log("Final", report.text);
console.table(report.steps.map(step => ({
  calls: step.toolCalls?.map(call => call.payload.toolName).join(", ") || "answer",
  input: step.usage?.inputTokens,
  output: step.usage?.outputTokens,
})));
console.log("Supervisor total", report.totalUsage);
