import { mastra } from "../src/mastra/index.ts";

const agent = mastra.getAgent("notesAgent");
const chats = {
  A: { resource: "sid", thread: "chat-a" },
  B: { resource: "sid", thread: "chat-b" },
  C: { resource: "rahul", thread: "chat-c" },
};

const chat = process.argv[2];
if (chat !== "A" && chat !== "B" && chat !== "C") {
  throw new Error("Choose chat A, B or C.");
}

const chatIds = chats[chat];
if (!chatIds.resource || !chatIds.thread) throw new Error("Fill in the chat IDs.");

const prompt = process.argv[3] === "save" && chat === "A"
  ? "My project is called Cedar. Acknowledge briefly."
  : "What is my project's name? If I haven't told you, say unknown.";

const result = await agent.generate(prompt, {
  memory: chatIds,
  instructions: "Use only this conversation's history. Answer briefly.",
  toolChoice: "none",
});
console.log(chat, result.text);
