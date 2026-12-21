import { mastra } from "../src/mastra/index.ts";

const memory = await mastra.getAgent("notesAgent").getMemory();
if (!memory) throw new Error("Agent memory is missing.");

const chats = [
  { resourceId: "sid", threadId: "chat-a" },
  { resourceId: "sid", threadId: "chat-b" },
  { resourceId: "rahul", threadId: "chat-c" },
];

if (process.argv[2] === "save") {
  await memory.updateWorkingMemory({
    ...chats[0],
    workingMemory: "Prefers concise answers with TypeScript examples.",
  });
}

for (const chat of chats) {
  console.log(chat.threadId, await memory.getWorkingMemory(chat));
}
