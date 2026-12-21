import assert from "node:assert/strict";
import { Agent } from "@mastra/core/agent";
import { InMemoryStore } from "@mastra/core/storage";
import { Memory } from "@mastra/memory";

const model = "deepseek/deepseek-v4-flash";
const memory = new Memory({
  storage: new InMemoryStore(),
  options: { lastMessages: 6 },
});

const agents = {
  reception: new Agent({
    id: "reception", name: "Reception", model, memory,
    instructions: "Acknowledge the user's request with just 'Received'.",
  }),
  sales: new Agent({
    id: "sales", name: "Sales", model, memory,
    instructions: "Use only conversation history. Return the city and report ID, or UNKNOWN if missing.",
  }),
};

// Each chat has its own active agent. The app handles the user's selection.
type Chat = { active: keyof typeof agents; thread: string };
const chat: Chat = { active: "reception", thread: "report-chat" };

async function send(session: Chat, message: string) {
  const agent = agents[session.active];
  const reply = await agent.generate(message, {
    memory: { resource: "demo-user", thread: session.thread },
    maxSteps: 1,
  });
  console.log(session.thread, agent.id, reply.text);
  return reply.text;
}

await send(chat, "I need help with the Mumbai sales report R-417.");
chat.active = "sales"; // The user selects Sales. Future messages go directly there.

const followUp = "Which city and report ID are we discussing?";
const sameThread = await send(chat, followUp);
const newThread = await send({ active: "sales", thread: "fresh-chat" }, followUp);

assert.match(sameThread, /Mumbai/i);
assert.match(sameThread, /R-417/i);
assert.match(newThread, /^UNKNOWN[.!]?$/i);
