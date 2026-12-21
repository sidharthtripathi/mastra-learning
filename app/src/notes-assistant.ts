import { Agent } from "@mastra/core/agent";
import { Memory } from "@mastra/memory";
import { searchNotes } from "./search-notes.ts";

export const notesAgent = new Agent({
  id: "notes-assistant",
  name: "Notes Assistant",
  model: "deepseek/deepseek-v4-flash",
  instructions: "Use searchNotes first. Base your answer only on the matching notes and cite their IDs in sourceIds.",
  tools: { searchNotes },
  memory: new Memory({
    options: {
      lastMessages: 10,
      workingMemory: {
        enabled: true,
        scope : "resource"
      }
      }
    }),
});
