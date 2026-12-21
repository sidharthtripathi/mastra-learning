import { Mastra } from "@mastra/core/mastra";
import { LibSQLStore } from "@mastra/libsql";
import { notesAgent } from "../notes-assistant.ts";
import { searchNotes } from "../search-notes.ts";

export const mastra = new Mastra({
  server: { host: "127.0.0.1" },
  agents: {
    notesAgent,
  },
  tools: { searchNotes },
  storage: new LibSQLStore({
    id: "learning-storage",
    // Resolve from this module so Studio and standalone scripts share app/data/mastra.db.
    url: new URL("../../data/mastra.db", import.meta.url).href,
  }),
});
