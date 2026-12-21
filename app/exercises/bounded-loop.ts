import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { Agent } from "@mastra/core/agent";
import { isMastraTimeoutError } from "@mastra/core/loop";
import { MastraLanguageModelV2Mock } from "@mastra/core/test-utils/llm-mock";
import { createTool } from "@mastra/core/tools";
import { notes, searchNotes } from "../src/search-notes.ts";

const maxSteps = 2;
const scenario = process.argv[2] ?? "normal";
assert.ok(["normal", "live", "slow", "error"].includes(scenario), "Use normal, live, slow or error");
const live = scenario === "live";
const totalMs = live ? 15000 : 1000;
let delayCancelled = false;

// Keep the real search tool for the normal run. Simulate failures locally.
const simulatedSearch = createTool({
  id: searchNotes.id,
  description: searchNotes.description,
  inputSchema: searchNotes.inputSchema,
  execute: async (input, { abortSignal }) => {
    if (scenario === "error") throw new Error("Notes unavailable");
    console.log("Starting a 3000 ms lookup");
    try {
      await delay(3000, undefined, { signal: abortSignal });
    } finally {
      delayCancelled = Boolean(abortSignal?.aborted);
      console.log({ delayCancelled });
    }
    assert.ok(searchNotes.execute);
    return searchNotes.execute(input);
  },
});

const usage = { inputTokens: 1, outputTokens: 1, totalTokens: 2 };
const mockModel = new MastraLanguageModelV2Mock({
  async doGenerate({ prompt }) {
    const toolMessage = prompt.find(message => message.role === "tool");
    if (toolMessage) {
      const content = JSON.stringify(toolMessage.content);
      const failed = content.includes("Notes unavailable");
      if (failed) console.log("Model received tool error: Notes unavailable");
      else assert.match(content, /N1/);
      const text = failed ? "I couldn't check the notes." : "Indexes can speed up reads [N1].";
      return {
        content: [{ type: "text", text }],
        finishReason: "stop",
        usage,
        warnings: [],
      };
    }

    return {
      content: [{
        type: "tool-call",
        toolCallId: "lookup-1",
        toolName: "searchNotes",
        input: JSON.stringify({ query: "speed up reads" }),
      }],
      finishReason: "tool-calls",
      usage,
      warnings: [],
    };
  },
});
const agent = new Agent({
  id: "bounded-notes",
  name: "Bounded notes",
  model: live ? "deepseek/deepseek-v4-flash" : mockModel,
  instructions: "Use searchNotes once with the keyword 'indexes'. Answer in one sentence based on the matching note and cite its ID in square brackets.",
  tools: { searchNotes: live || scenario === "normal" ? searchNotes : simulatedSearch },
});

const started = performance.now();
try {
  const result = await agent.generate("Can indexes help reads?", {
    maxSteps,
    modelSettings: { timeout: { totalMs }, maxOutputTokens: 256, maxRetries: 0 },
  });
  if (result.error) throw result.error;
  console.dir({
    maxSteps,
    steps: result.steps.length,
    toolResults: result.steps.flatMap(step =>
      step.toolResults.map(({ payload }) => ({
        isError: Boolean(payload.isError),
        result: payload.result,
      }))
    ),
    finishReason: result.finishReason,
    text: result.text,
  }, { depth: 5 });
  assert.notEqual(scenario, "slow", "Expected the run to time out");
  if (live) {
    const expected = notes.find(note => note.id === "N1");
    assert.ok(expected);
    const retrieved = result.steps.some(step => step.toolResults.some(({ payload }) =>
      payload.toolName === "searchNotes" && !payload.isError && Array.isArray(payload.result) &&
      payload.result.some(note => note.id === expected.id && note.text === expected.text)
    ));
    assert.ok(retrieved, "Expected searchNotes to return N1 with its original text");
    assert.match(result.text, /\[N1\]/, "Expected a citation for N1");
    console.log({ retrieved, totalTokens: result.totalUsage.totalTokens });
  }
  if (scenario === "error" && maxSteps >= 2) {
    assert.equal(result.text, "I couldn't check the notes.");
  }
} catch (error) {
  if (scenario !== "slow" || !isMastraTimeoutError(error)) throw error;
  console.log({
    error: error.name,
    timeoutType: error.timeoutType,
    elapsedMs: Math.round(performance.now() - started),
    modelCalls: mockModel.doGenerateCalls.length,
  });
  assert.equal(error.timeoutType, "total");
  assert.ok(delayCancelled);
}
