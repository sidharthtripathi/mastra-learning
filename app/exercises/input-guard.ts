import assert from "node:assert/strict";
import { Agent } from "@mastra/core/agent";
import type { Processor } from "@mastra/core/processors";
import { createMockModel } from "@mastra/core/test-utils/llm-mock";

function shouldBlock(text: string): boolean {
  return text.includes("[PRIVATE]");
}

const guard = {
  id: "private-marker",
  async processInput({ messages, abort }) {
    for (const message of messages) {
      if (message.role !== "user") continue;
      for (const part of message.content.parts ?? []) {
        if (part.type === "text" && shouldBlock(part.text)) {
          abort("Private marker detected");
        }
      }
    }
    return messages;
  },
} satisfies Processor;

// Local fixture. Only synthetic messages go through the unguarded comparison.
const examples = [
  { input: "Summarize these notes", marked: false },
  { input: "Summarize [PRIVATE] notes", marked: true },
];
for (const guarded of [false, true]) {
  let calls = 0;
  const countCall = () => { calls += 1; };
  const model = createMockModel({
    version: "v2", mockText: "OK", spyGenerate: countCall, spyStream: countCall,
  });
  if (model.specificationVersion !== "v2") throw new Error("Expected a v2 mock");
  const agent = new Agent({
    id: guarded ? "guarded" : "baseline",
    name: "Input guard lab",
    instructions: "Reply OK.",
    model,
    inputProcessors: guarded ? [guard] : [],
  });
  for (const { input, marked } of examples) {
    calls = 0;
    const result = await agent.generate(input);
    const blocked = Boolean(result.tripwire);
    console.log({ guarded, marked, calls, blocked });
    const expected = guarded && marked;
    assert.equal(calls, expected ? 0 : 1, "Unexpected number of model calls");
    assert.equal(blocked, expected, "Unexpected tripwire status");
  }
}
