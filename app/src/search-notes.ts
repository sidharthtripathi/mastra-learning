import { createTool } from "@mastra/core/tools";
import { z } from "zod";

export const notes = [
  { id: "N1", text: "Indexes can speed up reads." },
  { id: "N2", text: "Maintaining indexes adds work to writes." },
  { id: "N3", text: "Transactions can group writes atomically." },
];

export const searchNotes = createTool({
  id: "search-notes",
  description: "Search local notes by keyword and return matching notes with source IDs.",
  inputSchema: z.object({
    query: z.string().trim().min(1,"Cannot be empty"),
  }),
  outputSchema: z.array(z.object({ id: z.string(), text: z.string() })),
  mcp: { annotations: { readOnlyHint: true } },
  execute: async ({ query }) => {
    // The stdio MCP server reserves stdout for protocol messages.
    console.error("Search executed for", JSON.stringify(query));
    return notes.filter(note => note.text.toLowerCase().includes(query.toLowerCase()));
  },
});
