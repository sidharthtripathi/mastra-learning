import { MCPServer } from "@mastra/mcp";
import { searchNotes } from "../src/search-notes.ts";

const server = new MCPServer({
  id: "notes",
  name: "Local notes",
  version: "1.0.0",
  tools: { searchNotes },
});

await server.startStdio();
