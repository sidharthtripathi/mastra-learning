import assert from "node:assert/strict";
import { Mastra } from "@mastra/core/mastra";
import { InMemoryStore } from "@mastra/core/storage";
import { createStep, createWorkflow } from "@mastra/core/workflows";
import { Observability, TestExporter } from "@mastra/observability";
import { z } from "zod";
import { notesAgent } from "../src/notes-assistant.ts";

// Local exercise only. Use a fresh store and keep spans in this process.
const readOnly = process.argv.includes("--read-only");
const exporter = new TestExporter({ storeLogs: false, logMetricsOnFlush: false });
const observability = new Observability({
  configs: {
    local: { serviceName: "research-lab", exporters: [exporter], includeInternalSpans: true },
  },
});
const request = z.object({ question: z.string() });
const response = z.object({ answer: z.string(), sourceIds: z.array(z.string()) });
const ask = createStep({
  id: "ask-notes",
  inputSchema: request,
  outputSchema: response,
  execute: async ({ inputData, tracingContext }) => {
    const result = await notesAgent.generate(inputData.question, {
      tracingContext,
      memory: {
        resource: "lab-user", thread: "trace-example",
        options: readOnly ? { readOnly: true } : undefined,
      },
      maxSteps: 3,
      structuredOutput: { schema: response, jsonPromptInjection: "auto" },
    });
    return response.parse(result.object);
  },
});
const research = createWorkflow({
  id: "trace-research", inputSchema: request, outputSchema: response,
}).then(ask).commit();
const mastra = new Mastra({
  storage: new InMemoryStore(), agents: { notesAgent }, workflows: { research },
  observability, logger: false,
});

try {
  const run = await mastra.getWorkflow("research").createRun();
  const result = await run.start({
    inputData: { question: "Search for 'indexes'. In one sentence, what is the trade-off? Cite both note IDs." },
    tracingOptions: { hideInput: true, hideOutput: true },
  });
  await observability.flush();
  const spans = exporter.getAllSpans().sort((a, b) => +a.startTime - +b.startTime);
  const start = spans[0]?.startTime.getTime() ?? 0;
  const ids = new Map(spans.map((s, i) => [s.id, i + 1]));
  // Show selected spans while preserving their original IDs. Parent durations
  // include their children, so adding every duration would double-count time.
  const visible = new Set(["agent_run", "memory_operation", "model_inference", "tool_call"]);
  for (const span of spans) {
    if (span.parentSpanId && !visible.has(span.type) && !process.argv.includes("--all")) continue;
    const parent = span.parentSpanId ? ids.get(span.parentSpanId) : "-";
    const elapsed = span.endTime ? +span.endTime - +span.startTime : "open";
    console.log("Span", ids.get(span.id), "parent", parent, span.type, span.name,
      "start", +span.startTime - start, "ms duration", elapsed, "ms", span.outcome ?? "");
  }
  console.log("Run", result.status, "trace count", new Set(spans.map(s => s.traceId)).size, "spans", spans.length);
  if (result.status === "success") {
    console.log("Source IDs", result.result.sourceIds);
    console.log("Answer", result.result.answer);
    if (readOnly) {
      const tools = spans.filter(s => s.type === "tool_call");
      assert.ok(tools.some(s => s.name.includes("searchNotes")), "Missing notes lookup");
      assert.ok(!tools.some(s => s.name.includes("updateWorkingMemory")), "Unexpected memory update");
      assert.deepEqual([...result.result.sourceIds].sort(), ["N1", "N2"]);
    }
  } else process.exitCode = 1;
} finally {
  await observability.shutdown();
}
