import assert from "node:assert/strict";
import { join } from "node:path";
import { Agent } from "@mastra/core/agent";
import { Workspace } from "@mastra/core/workspace";
import { MCPClient } from "@mastra/mcp";
import { searchNotes } from "../src/search-notes.ts";

const workspace = new Workspace({
  skills: [join(import.meta.dirname, "../skills")],
});
const client = process.argv.includes("--mcp") ? new MCPClient({
  servers: {
    notes: {
      command: process.execPath,
      args: [join(import.meta.dirname, "notes-mcp-server.ts")],
      inheritDefaultEnv: false,
    },
  },
}) : undefined;

try {
  await workspace.init();
  const catalog = await workspace.skills?.list();
  const skill = catalog?.find(entry => entry.name === "cite-notes");
  assert.ok(skill, "Missing cite-notes in the skill catalog");
  console.log("Discovered", skill.name, skill.description);

  const searchTool = client ? "notes_searchNotes" : "searchNotes";
  const availableTools = client ? await client.listTools() : { searchNotes };
  assert.deepEqual(Object.keys(availableTools), [searchTool]);
  console.log("Registered", searchTool);
  const agent = new Agent({
    id: "notes-skill-lab",
    name: "Notes skill lab",
    model: "deepseek/deepseek-v4-flash",
    instructions: "Load a relevant skill before starting the task if one matches the request.",
    workspace,
    tools: availableTools,
  });

  const result = await agent.generate("What do my notes say about the trade-off between reads and writes with indexes?", {
    maxSteps: 4,
    maxProcessorRetries: 0,
    modelSettings: { maxRetries: 0, maxOutputTokens: 384, timeout: { totalMs: 20000 } },
  });
  if (result.error) throw result.error;
  const tools = result.steps.flatMap(step => step.toolResults.map(tool => tool.payload));
  for (const tool of tools) console.log(tool.toolName, tool.result);
  console.log("Answer", result.text);

  const loaded = tools.find(tool => tool.toolName === "skill" && !tool.isError);
  assert.ok(loaded, "The agent did not load the skill");
  assert.match(JSON.stringify(loaded.result), /source ID in square brackets/);
  const retrieved = new Set<string>();
  for (const tool of tools) {
    if (tool.toolName !== searchTool || tool.isError) continue;
    assert.ok(Array.isArray(tool.result), "Expected a list of notes");
    for (const note of tool.result) retrieved.add(note.id);
  }
  for (const id of ["N1", "N2"]) {
    assert.ok(retrieved.has(id), `Missing result ${id}`);
    assert.ok(result.text.includes(`[${id}]`), `Missing citation ${id}`);
  }
} finally {
  await Promise.all([client?.disconnect(), workspace.destroy()]);
}
