import assert from "node:assert/strict";
import { AgentController } from "@mastra/core/agent-controller";
import { LibSQLStore } from "@mastra/libsql";
import { notesAgent } from "../src/notes-assistant.ts";

// Keep the lab separate from the application's database.
const storage = new LibSQLStore({ id: "notes-lab", url: ":memory:" });
const threadId = "study";

async function openSession(id: string) {
  const controller = new AgentController({
    id: "notes-controller",
    agent: notesAgent,
    storage,
    maxSteps: 5,
    modes: [
      {
        id: "explain", name: "Explain", metadata: { default: true },
        instructions: "Explain the requested topic in two short sentences using matching notes.",
      },
      {
        id: "quiz", name: "Quiz",
        instructions: "Ask me one question based on our conversation so far. Use the previous topic to search the notes. Wait for my answer without revealing it.",
      },
    ],
  });
  await controller.init();
  const session = await controller.createSession({ id, resourceId: "sid", threadId });
  await session.permissions.setForTool({ toolName: "searchNotes", policy: "allow" });
  return session;
}

async function send(session: Awaited<ReturnType<typeof openSession>>, content: string) {
  console.log(session.mode.get(), content);
  let text = "";
  const unsubscribe = session.subscribe(event => {
    if (event.type === "tool_approval_required") {
      console.log("Unexpected approval request", event.toolName);
      void session.respondToToolApproval({ toolCallId: event.toolCallId, decision: "decline" });
    }
    if (event.type === "message_update" && event.event.type === "text-delta") {
      text += event.event.delta;
    } else if (event.type === "agent_start" || event.type === "agent_end") {
      console.log(event.type);
    }
  });
  try {
    await session.sendMessage({ content });
    console.log(text);
    assert.ok(text.trim(), "Expected a streamed response");
    return text;
  } finally {
    unsubscribe();
  }
}

const first = await openSession("tab-1");
const explanation = await send(first, "Explain the trade-off with database indexes. Search for 'indexes'.");
assert.match(explanation, /reads/i);
assert.match(explanation, /writes/i);
await first.mode.switch({ modeId: "quiz" });

const resumed = await openSession("tab-2");
const history = await resumed.thread.listMessages({ threadId });
console.log("Reopened", threadId, resumed.mode.get(), history.length, "messages");
assert.equal(resumed.mode.get(), "quiz");
assert.ok(history.some(message => message.role === "assistant"));
const quiz = await send(resumed, "Quiz me.");
assert.match(quiz, /\?/);
