import assert from "node:assert/strict";
import { createScorer } from "@mastra/core/evals";
import { fastembed } from "@mastra/fastembed";
import { LibSQLVector } from "@mastra/libsql";
import { z } from "zod";
import { notes } from "../src/search-notes.ts";

// Keep expected evidence independent of the data being indexed.
const read = { id: "N1", text: "Indexes can speed up reads." };
const write = { id: "N2", text: "Maintaining indexes adds work to writes." };
const atomic = { id: "N3", text: "Transactions can group writes atomically." };
const cases = [
  { query: "What are the advantages and disadvantages of database indexes?", expected: [read, write] },
  { query: "tradeoff we get when adding faster lookups from DB", expected: [read, write] },
  { query: "How can I make several database changes succeed or fail together?", expected: [atomic] },
];
// Report this earlier paraphrase separately to keep the original three cases comparable.
const challenge = {
  query: "save two changes as single operation such that if both are T then only it is T otherwise the operation fails and no change happens to any of two",
  expected: [atomic],
};

const evidence = z.array(z.object({ id: z.string(), text: z.string() }));
const type = {
  input: z.object({ query: z.string(), expected: evidence }),
  output: evidence,
};
const scorer = createScorer({
  id: "evidence-f1",
  description: "Give partial credit for correct ID and text pairs. Each expected pair counts once.",
  type,
}).generateScore(({ run }) => {
  assert.ok(run.input, "Missing evaluation case");
  const { expected } = run.input;
  const hits = run.output;
  const correct = expected.filter(source =>
    hits.some(hit => hit.id === source.id && hit.text === source.text)
  ).length;
  const total = expected.length + hits.length;
  return total === 0 ? 1 : (2 * correct) / total;
});

const exact = createScorer({
  id: "exact-evidence",
  description: "Require every expected ID with its original text and no extras, in any order.",
  type,
}).generateScore(({ run }) => {
  assert.ok(run.input, "Missing evaluation case");
  const { expected } = run.input;
  return Number(run.output.length === expected.length && expected.every(source =>
    run.output.some(hit => hit.id === source.id && hit.text === source.text)
  ));
});

async function evaluate(input: typeof cases[number], output: z.infer<typeof evidence>) {
  const { score: f1 } = await scorer.run({ input, output });
  const { score: strict } = await exact.run({ input, output });
  assert.ok(f1 !== undefined && (strict === 0 || strict === 1));
  return { f1, strict };
}

for (const [name, output, strict, f1] of [
  ["reversed order", [write, read], 1, 1],
  ["extra N3", [read, write, atomic], 0, 0.8],
  ["missing N2", [read], 0, 2 / 3],
  ["swapped text", [{ ...read, text: write.text }, { ...write, text: read.text }], 0, 0],
  ["empty", [], 0, 0],
] as const) {
  assert.deepEqual(await evaluate(cases[0], [...output]), { strict, f1 }, name);
}

// Demo release policy. Run all configurations for comparison, or use
// node exercises/retrieval-eval.ts --check=C to enforce one verdict in CI.
const configurations = [
  { name: "A", topK: 2, cutoff: undefined },
  { name: "B", topK: 1, cutoff: undefined },
  { name: "C", topK: 2, cutoff: 0.65 },
];
const selected = process.argv[2];
const runs = configurations.filter(c => selected === undefined || selected === "--check=" + c.name);
assert.ok(runs.length, "Use --check=A, --check=B or --check=C");
const minimumF1 = 0.85;
const store = new LibSQLVector({ id: "eval", url: ":memory:" });
const indexName = "notes";
try {
  const { embeddings } = await fastembed.small.doEmbed({ values: notes.map(n => n.text) });
  await store.createIndex({ indexName, dimension: embeddings[0].length, metric: "cosine" });
  await store.upsert({ indexName, vectors: embeddings, ids: notes.map(n => n.id), metadata: notes });
  const inputs = [...cases, challenge];
  const queries = await fastembed.small.doEmbed({ values: inputs.map(c => c.query) });
  for (const { name, topK, cutoff } of runs) {
    let passed = 0;
    let totalF1 = 0;
    let criticalPassed = false;
    console.log({ topK, cutoff });
    for (const [i, input] of inputs.entries()) {
      const hits = await store.query({ indexName, queryVector: queries.embeddings[i], topK });
      const output = hits.filter(hit => cutoff === undefined || hit.score >= cutoff)
        .map(hit => ({ id: hit.id, text: hit.metadata?.text ?? "" }));
      const { strict, f1 } = await evaluate(input, output);
      console.log(input === challenge ? "challenge" : i + 1,
        hits.map(h => [h.id, h.score.toFixed(4)]), "kept", output.map(h => h.id), { strict, f1 });
      if (input === challenge) {
        // The critical case must include N3 with the right text. Extra hits are allowed.
        criticalPassed = output.some(hit => hit.id === atomic.id && hit.text === atomic.text);
        continue;
      }
      passed += strict;
      totalF1 += f1;
    }
    const meanF1 = totalF1 / cases.length;
    const release = meanF1 >= minimumF1 && criticalPassed;
    console.log("Original cases only:", { passed, meanF1 });
    console.log("Release check", name, { thresholdPassed: meanF1 >= minimumF1, criticalPassed, release });
    if (selected && !release) process.exitCode = 1;
  }
} finally {
  await store.close();
}
