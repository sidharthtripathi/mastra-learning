import { Agent } from "@mastra/core/agent";

const agent = new Agent({
  id: "preflight",
  name: "Preflight",
  instructions: "Reply briefly.",
  model: "deepseek/deepseek-v4-flash",
});

const response = await agent.generate("Reply with exactly: READY");
console.log(response.text);
