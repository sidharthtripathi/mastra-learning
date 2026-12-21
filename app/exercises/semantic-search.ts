import { fastembed } from "@mastra/fastembed";
import { LibSQLVector } from "@mastra/libsql";
import { notes } from "../src/search-notes.ts";

const query = process.argv[2] ?? "faster database lookups";
const store = new LibSQLVector({ id: "note-search", url: ":memory:" });
const indexName = "notes";

try {
  const { embeddings } = await fastembed.small.doEmbed({
    values: notes.map(note => note.text),
  });
  await store.createIndex({ indexName, dimension: embeddings[0].length, metric: "cosine" });
  await store.upsert({ indexName, vectors: embeddings, ids: notes.map(note => note.id), metadata: notes });

  const { embeddings: [queryVector] } = await fastembed.small.doEmbed({ values: [query] });
  const hits = await store.query({ indexName, queryVector, topK: 3 });
  console.log(query, queryVector.length, "dimensions");
  console.table(hits.map(hit => ({
    id: hit.id, similarity: hit.score.toFixed(4), text: hit.metadata?.text,
  })));
} finally {
  await store.close();
}
