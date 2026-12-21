import { Mastra } from "@mastra/core/mastra";
import { InMemoryStore } from "@mastra/core/storage";
import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
import { searchNotes } from "../src/search-notes.ts";

// Lab fixture: how many drafts should cite a missing note before recovering?
const stateSchema = z.object({ attempts: z.number() });
const request = z.object({ query: z.string().trim().min(1), badDrafts: z.number().int().nonnegative() });
const notes = z.array(z.object({ id: z.string(), text: z.string() }));
const gathered = z.object({ notes, badDrafts: z.number().int().nonnegative() });
const draft = z.object({
  answer: z.string(),
  gatheredIds: z.array(z.string()),
  citedIds: z.array(z.string()).min(1),
});

const gather = createStep({
  id: "gather",
  inputSchema: request,
  outputSchema: gathered,
  execute: async ({ inputData }) => {
    const result = await searchNotes.execute!({ query: inputData.query }, {});
    return { notes: notes.parse(result), badDrafts: inputData.badDrafts };
  },
});

// A second local source overlaps with the notes collection at N2.
const archive = createStep({
  id: "archive",
  inputSchema: request,
  outputSchema: notes,
  execute: async ({ inputData }) => [
    { id: "N2", text: "Maintaining indexes adds work to writes." },
    { id: "N4", text: "Indexes require additional storage." },
  ].filter(note => note.text.toLowerCase().includes(inputData.query.toLowerCase())),
});

const merge = createStep({
  id: "merge",
  inputSchema: z.object({ gather: gathered, archive: notes }),
  outputSchema: gathered,
  execute: async ({ inputData: { gather, archive } }) => {
    const combined = [...gather.notes, ...archive];
    const unique = new Map(combined.map(note => [note.id, note]));
    console.log("merge", {
      gather: gather.notes.map(note => note.id),
      archive: archive.map(note => note.id),
      merged: [...unique.keys()],
    });
    return { notes: [...unique.values()], badDrafts: gather.badDrafts };
  },
});

const ready = createStep({
  id: "ready",
  inputSchema: gathered,
  outputSchema: gathered,
  execute: async ({ inputData }) => inputData,
});

const noResults = createStep({
  id: "noResults",
  inputSchema: gathered,
  outputSchema: z.string(),
  execute: async () => "No notes found.",
});

const route = createStep({
  id: "route",
  inputSchema: z.object({ ready: gathered.optional(), noResults: z.string().optional() }),
  outputSchema: gathered,
  execute: async ({ inputData, bail }) => {
    if (inputData.ready) return inputData.ready;
    return bail({ answer: inputData.noResults, gatheredIds: [], citedIds: [] });
  },
});

const synthesize = createStep({
  id: "synthesize",
  inputSchema: gathered,
  outputSchema: gathered.extend(draft.shape),
  stateSchema,
  execute: async ({ inputData, state, setState }) => {
    const attempts = state.attempts + 1;
    await setState({ attempts });
    const gatheredIds = inputData.notes.map(note => note.id);
    return {
      ...inputData, // Keep the source notes available for another iteration.
      answer: inputData.notes.map(note => note.text).join(" "),
      gatheredIds,
      citedIds: attempts <= inputData.badDrafts ? ["N1", "N99"] : gatheredIds,
    };
  },
});

function unknownIds({ gatheredIds, citedIds }: z.infer<typeof draft>) {
  return citedIds.filter(id => !gatheredIds.includes(id));
}

const validate = createStep({
  id: "validate",
  inputSchema: draft,
  outputSchema: draft,
  execute: async ({ inputData }) => {
    const invalidIds = unknownIds(inputData);
    if (invalidIds.length) throw new Error("Unknown citations: " + invalidIds.join(", "));
    return draft.parse(inputData);
  },
});

const research = createWorkflow({
  id: "research",
  inputSchema: request,
  stateSchema,
  outputSchema: draft.extend({ citedIds: z.array(z.string()) }),
})
  .parallel([gather, archive])
  .then(merge)
  .branch([
    [async ({ inputData }) => inputData.notes.length > 0, ready],
    [async ({ inputData }) => inputData.notes.length === 0, noResults],
  ])
  .then(route)
  .dountil(synthesize, async ({ inputData, iterationCount }) =>
    unknownIds(inputData).length === 0 || iterationCount >= 3
  )
  .then(validate)
  .commit();

// Store snapshots in memory for this exercise only.
const mastra = new Mastra({
  storage: new InMemoryStore(),
  workflows: { research },
  logger: false,
});
const store = await mastra.getStorage()?.getStore("workflows");
for (const inputData of [
  { query: "unmatched", badDrafts: 0 },
  { query: "indexes", badDrafts: 0 },
  { query: "indexes", badDrafts: 1 },
  { query: "indexes", badDrafts: 3 },
]) {
  const run = await research.createRun();
  const result = await run.start({ inputData, initialState: { attempts: 0 } });
  console.log(result.status, result.status === "success" ? result.result :
    result.status === "failed" ? result.error.message : result.status);
  const snapshot = await store?.loadWorkflowSnapshot({ runId: run.runId, workflowName: research.id });
  console.log("snapshot", snapshot?.status, snapshot?.value, Object.keys(snapshot?.context ?? {}));
}
