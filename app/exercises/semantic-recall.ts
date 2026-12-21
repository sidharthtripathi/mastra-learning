import { fastembed } from "@mastra/fastembed";
import { LibSQLStore, LibSQLVector } from "@mastra/libsql";
import { Memory } from "@mastra/memory";

const memory = new Memory({
  storage: new LibSQLStore({ id: "recall-store", url: ":memory:" }),
  vector: new LibSQLVector({ id: "recall-vector", url: ":memory:" }),
  embedder: fastembed.small,
  options: {
    lastMessages: false, // Isolate semantic matches from recent history.
    semanticRecall: { topK: 1, messageRange: 0, scope: "thread" },
  },
});

const chat = { resourceId: "sid", threadId: "chat-a" };
await memory.createThread(chat);
const examples = ["My project is called Cedar.", "I enjoy baking bread."];
const start = Date.now();
await memory.saveMessages({
  messages: examples.map((text, i) => ({
    ...chat,
    id: "example-" + i,
    role: "user",
    type: "text",
    createdAt: new Date(start + i),
    content: { format: 2, parts: [{ type: "text", text }] },
  })),
});

for (const vectorSearchString of [undefined, "What did I name my application?", "What do I like to bake?"]) {
  const { messages } = await memory.recall({ ...chat, vectorSearchString });
  console.log(vectorSearchString ?? "No query", messages.map(m => m.content.parts[0]));
}
