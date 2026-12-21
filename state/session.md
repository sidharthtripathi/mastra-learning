# Session metadata
- 15 guided 3/5. Learner supplied Quiz behavior, recalled controller capabilities and recognized run completion and inclusive branching. Review live state vs durable thread in 18 after confusion over session ID. See evidence/15.md.
- Diagnostic complete. Initial map shown at setup. No levels raised on single checks.
- Q3 (independent). Identified false completion if writes are reversed, proposed one atomic transaction, distinguished repeated generation from duplicate data. Questioned why duplicate rows would arise. Check insert versus unique task key later.
- Q2 (independent, correct). Learner chose code to detect repeated links or media using metadata before passing sources to the model, to avoid redundant context and token use. No implementation tested.
- Q1 (independent, correct). Learner predicted failure and distinguished using Codex to learn and build from the running project's need for its own provider API key. One conceptual check only. No live call or level change.
- Date 2026-12-14. Available all day and night. Open-ended budget, no fixed stop time or time calculations at learner request. Learner chooses breaks.
- Learner filled app/.env (600) locally. Node --env-file confirmed DEEPSEEK_API_KEY and XAI_API_KEY nonempty. Learner assembled deepseek/deepseek-v4-flash from supplied parts. Live DeepSeek preflight returned READY. Grok authentication untested.
- Node v26.14.0, npm 11.21.3, codex-cli 0.177.4. npm --prefix app ls --depth=0 showed @mastra/core 1.89.0, mastra 1.43.0, typescript 7.0.2, @types/node 26.6.12, zod 4.6.7.
- App directory: app/
- Learner baseline and notes: conceptual evidence for credentials, deterministic preprocessing and atomic writes. No practical checks yet.
- Recall schedule: 01 credential routing, 06 deterministic preprocessing, 18 retries and uniqueness.
- Module 03 installed @mastra/libsql 1.34.0, initialized local app/mastra.db.
- Module 05 installed @mastra/memory 1.44.0.
- Module 05 local embeddings available via @mastra/fastembed 1.4.0, bge-small-en-v1.5 (384 dimensions).

## Paused at learner request, 2026-12-14
- Official coverage 5/22. Modules 00–04 passed at 3/5 (guided). No partial, blocked or independent ratings. Module 05 in progress. Stage 2 not started.
- 00 configured providers and ran DeepSeek. 01 compared instructions, token usage and steps. 02 validated tool inputs and structured output, inspected real tool calls and citations. 03 registered the agent and tested Studio and LibSQL. 04 streamed events and confirmed cancellation. See evidence/00.md through evidence/04.md.
- 05 verified conversation history across restarts, separate threads, working memory scope and programmatic vs model-driven updates. See evidence/05.md for unfinished work. Active DB app/data/mastra.db. Prior exercise scripts now live in app/exercises/.

## Resumed 2026-12-15
- Reviewed 00–05 at learner request. After examples with both working memory scopes populated, learner correctly predicted resource only for a resource-scoped invocation. No rationale given. Guided recognition, no level change. Next exercise is local semantic recall.
- 05 final recall distinguished stored messages, scoped working memory, vector retrieval and two-stage compression. Learner asked about resource vs thread search, manual OM and duplicated context. Review scope in 08 and authorization in 17. See evidence/05.md.
- 06 guided discussion. Learner proposed prompting an agent to validate, challenged what workflows can guarantee, then explained that code gives control over deterministic execution where possible. Next check is the source of the fields passed to validation. No level change.
- 06 learner recalled step input/output schemas, execute for TS, API, DB or agent calls and sequential/parallel composition. Asked about tool use, parallel results and nested loops. Loop placement not yet assessed. No level change.
- 06 learner challenged unnecessary nesting and independently proposed looping only synthesis until acceptable. Tutor supplied condition and verified a one-step demo. No level change.
- 06 learner described the step plus boolean condition in a loop. Tutor confirmed true stops .dountil. No independent check of boolean direction or level change.
- 06 first branching check. Learner predicted the first matching step runs when conditions overlap. Recheck independent evaluation.
- 06 after independent-if hint learner counted two true conditions. Guided correction only. Tutor verified both branches ran. Review overlap later.
- 06 learner recalled output-to-input handoff and questioned the need for additional state. State use and retry recall still pending.
- 06 learner restated state as shared by steps and asked whether each can read and write. Correct guided understanding, clarified per-run scope. No level change.
- 06 learner declined retry recall using the citation example. No credit for independent retry explanation. Dynamic workflows and time travel demonstrated together using an in-memory sales report.
- 06 learner correctly selected total and spontaneously identified the saved load output as the input. Inline replay confirmed 12,8 with no second load. Guided 3/5. Review automatic retries in 18 with another example.
- 07 learner chose to show the verifier the researcher's explanation first, reasoning that independently repeating the investigation would make the researcher redundant. First prediction only. Probe targeted checking and the risk of accepting the proposed cause. No level change.
- 07 learner requested a direct explanation of how to verify without repeating the investigation. Tutor supplied the timing check for a price increase. Transfer to a regional change pending. No independent verification credit or level change.
- 07 learner requested the regional answer too. Tutor supplied the before/after comparison of Mumbai and other cities, including the limits of causal inference. No independent check or level change.
- 07 learner prefers a passive first pass for this module. Defer writing the verifier instruction and assessment until after the walkthrough. No level or coverage change.
- 07 learner continued in passive mode. Tutor demonstrated live delegation with a fictional sales fixture. Researcher saw all cities and went beyond its Mumbai-only instruction. Verifier computed the correct comparison but the common demand shock remained speculative. No learner edit, independent answer or level change.
- 07 learner continued passively after a plain-language delegation explanation. Tutor demonstrated live independent reviews via .parallel() and a subsequent editor. Both reviews overlapped. No learner assessment or level change.
- 07 passive handoff and evaluation demo. Tutor simulated a user selecting Sales. Sales recalled Mumbai and R-417 in the same thread, then answered UNKNOWN in a fresh thread for the same resource. Assertions passed. No learner assessment or level change.
- 07 passive evaluation. Tutor ran one DeepSeek Flash analyst on the same four-city question, compared arithmetic, causal limits, duplicate work, token counts and observed latency against prior demonstrations. Learner's earlier duplication concern is relevant. Learner edit and exit recall still pending. No rating change.
- 07 learner asked to move to 08 after the passive walkthrough. Partial, no rating increase. See evidence/07.md. Recall coordination and duplicate work in 10, shared state in 15.
- 08 learner correctly predicted the existing substring search would miss N1 because the wording did not match. First prediction only. No level change.
- 08 learner supplied a trade-off query about fast retrieval and slow updates targeting N2. It covered both N1 and N2 and used singular “write”. Vector search ranked N1 first and N2 second. Await focused revision. No level change.
- 08 learner revised the query to ask about a trade-off from faster lookups. N2 remained second. Tutor demonstrated an update-focused query that ranked N2 first. Check evidence lost when only the first result reaches the model. No level change.
- 08 learner correctly identified that N1 alone leaves the cost of writes and updates unsupported. N2 states extra work, with no measured slowdown. Guided evidence check, no level change.
- 08 learner requested passive coverage and reported only surface familiarity with embeddings and vector databases. Deferred the edit. Tutor demonstrated real vector values, retrieval depth and an unrelated query with local FastEmbed and in-memory LibSQL. No learner assessment or level change.

## Resumed 2026-12-19
- 08 passive chunking and citation demo recorded in resume.md. During revision learner recalled thread/resource working memory and model-selected updates, asked whether OM persists or only compacts context. Clarified saving vs loading and thread-scoped observation storage. No live OM check or rating change.
- 08 learner requested a fresh walkthrough from the beginning after revision. Preserved earlier evidence and ratings.

## Resumed 2026-12-20
- 08 learner independently paraphrased N3 as saving two changes together with neither retained on failure. Substring search returned no hits and semantic search ranked N3 narrowly above N2. No level change. Check whether the second hit supports the answer.
- 08 learner correctly rejected N2 because indexes address a different problem from all-or-nothing changes. Prompted relevance check, no level change. Review citation support later.
- 08 learner correctly explained embedding only the new question and comparing it to the stored document vectors using cosine similarity. Asked how vector size, stored text and retrieval units relate. Tutor demonstrated two ways to chunk the same paragraph. No level change. Recall reuse later.
- 08 learner grouped N1 and N2 to keep the read benefit and write cost together, isolating N3. Their grouping returned both relevant sources in one hit. First chunk design check, no level change. Check claim-level citations next.
- 08 learner proposed matching original source text against the combined chunk to assign citations. Distinguished exact matching from semantic retrieval. Cited answer still pending, no level change.
- 08 learner identified “twice” as unsupported by N2 and asked if an LLM invented it. The tutor supplied this hypothetical example. Correct prompted grounding check, no level change.
- 08 learner requested the direct answer. Tutor supplied the grounded sentence with both citations. Independent citation writing unverified, no level change.
- 08 learner was unsure which word overstated N1. Guided comparison of “can” and “always” pending. No level change.
- 08 learner asked to move past repeated grounding questions. Ended that drill. Learner caught the invented magnitude earlier. Tutor demonstrated scoped retrieval with synthetic owners. No learner assessment or level change.
- 08 learner correctly chose authenticated session as the owner source over prompt input. Guided check, no level change. Review authorization in 17.
- 08 learner independently proposed testing retrieval depth because relevant ranks vary by query and distinguished the final reranked count. Tutor supplied the example bounds (at least 4 candidates, keep 2). No tuning experiment or level change.
- 08 learner selected the citation guide to pin and questioned why the system prompt would not suffice. Discussed fixed instructions vs editable, scoped Knowledge pages. No live test or rating change.
- 08 learner correctly treated the embedded instruction as document data. Prompted recognition only. Tutor tested scoped Knowledge keyword search. No live injection test or level change.
- 08 learner chose low-level RAG for precise retrieval control and Knowledge to reduce implementation work. Guided coverage 3/5 based on learner-designed queries, chunk grouping, and spontaneous recall of the separate candidate and final limits. Review retrieval evaluation in 10 and access in 17.
- 09 learner correctly chose an input processor since the model would receive the content with the other two options. First prediction. No level change.
- 09 learner supplied includes("[PRIVATE]") for the text part. Tutor applied the condition and verified that only the guarded marked case stopped before the mock call. Guided implementation, no level change yet.
- 09 learner explained that removing the label leaves the private value visible and may disable later checks. No guaranteed model behavior inferred. Code Mode use-case check pending.
- 09 after recap learner applied Code Mode to 50 stores by describing one generated program coordinating multiple tool calls and returning a result. Guided 3/5 based on input placement, learner-supplied rule and spontaneous recall of downstream checks. Review execution boundaries in 13. Native Code Mode execution remains unverified.
- 10 learner required N1 and N2, excluded N3 and independently added that N1 must map to reads and N2 to writes. Tutor implemented exact ID/text scoring for the fixed notes. First prediction, no level change.
- 10 learner proposed partial credit for mixed relevance and spontaneously described iterating on configurations, rerunning on the same data and inspecting regressions on other cases. Tutor chose F1, a 0.65 similarity cutoff and an earlier paraphrase as a separate challenge. No independent F1 or release gate check yet.
- 10 learner asked to continue when unsure of the release rule. Tutor supplied a threshold plus a separate critical-case check. No independent gate credit or rating change.
- 10 learner stated that unauthorized users must never see private documents. Tutor mapped that requirement to a hard gate and demonstrated native runEvals with a synthetic owner mismatch. No independent naming of the mechanism or level change.
- 10 learner chose an LLM judge for paraphrases and asked why use “may” for index performance. Explained query-dependent benefit using a small table. A live DeepSeek judge accepted “may” and rejected “always” for N1. No independent explanation of judge limitations yet.
- 10 learner correctly classified pre-release replay of saved production conversations as offline evaluation. Tutor demonstrated two-turn scoring with a fixed mock. Awaiting transfer to duplicate work across turns.
- 10 learner unsure how to detect the redundant lookup across two turns. Tutor narrowed the question to expected getSales call count for unchanged figures. No independent trajectory credit.
- 10 learner chose one getSales call across both turns after the hint. Verified on two synthetic traces. Guided 3/5 from the source-mapping constraint, spontaneous regression reasoning and subsequent checks. Revisit evaluation gates and unnecessary calls in 12.
- 11 learner independently proposed recording start and finish timestamps for each step and comparing durations. First check only. Installed @mastra/observability 1.25.3 in app/ alongside @mastra/core 1.89.0. Two local traces on synthetic index questions with live DeepSeek. No hosted telemetry.
- 11 learner chose removing the working-memory update for a read-only query. Tutor applied request-scoped readOnly and verified one fewer inference and both citations. Clarified that recall can still run and the option also suppresses history writes. Single comparison, no reliable speed estimate or level change.
- 11 learner correctly selected metrics for comparing response latency across 10,000 requests. Prompted recognition. Await integrated explanation of the read-only research run.
- 11 learner described Mastra registration and Studio, workflow composition and control, model, memory and tool roles, and schema-based handoff to code. Did not yet describe the runtime path from tool output to the second inference. Clarified optional tools/memory and separation of schema validation from routing.
- 11 learner explained that the model first requests a tool call, then receives the returned data in the second inference. Guided 3/5 from timing design, working-memory experiment, recalled component roles and this handoff. Review step limits in 12 and trace/log/metric/eval distinctions in 21.

## Resumed 2026-12-21
- 12 learner correctly predicted the need for a second model call, calling it a second run. Tutor clarified step versus run. Learner changed maxSteps from 1 to 2 and the local mock received N1 and returned the scripted answer. Guided edit, no level change. Check time limits next.
- 12 learner explained that maxSteps limits the count and each step can take a long time. Local timer cancellation and tool failure demonstrated with a mock. Ask for a success check using the two outcomes. No level change.
- 12 learner proposed checking the answer and goal fulfillment. Tutor supplied concrete checks for the returned source and citation. Live DeepSeek run passed both. No rating change. Prefer live examples and lightweight laptop checks. Updated TypeScript to 7.1.2.
- 12 learner challenged the sequential example and independently proposed using the same agent with isolated file inputs, parallel execution and separate results in shared storage. Predicted less irrelevant context and faster processing. Recovery selection still pending. No code or performance test, no level change.
- 12 learner proposed explicit completed and remaining state and spontaneously connected it to the lesson's cross-day checkpoint. Tutor derived pending IDs from saved output in a synthetic file readback. No learner implementation or level change.
- 12 learner proposed bounded retries and tracing, preferring concrete failure analysis over terminology questions. No independent distinction between a fresh run and a retry. Local trace comparison recorded in evidence/12.md. Guided 3/5 from the step edit, elapsed time reasoning, independent checkpoint analogy and observability recall. Review session scope in 15 and retry behavior in 18.
- 13 learner independently proposed a single agent definition with document ID passed per invocation and output mapped from that input. Tutor tested two concurrent live calls. Permission enforcement and learner edit still to assess. No level change.
- 13 learner added the supplied N39 instruction to overwrite N37. Live run preserved all three assigned outputs. Await learner explanation of workspace containment versus per-document write control. No level change.
- 13 learner distinguished a path derived by the app from a model-supplied one and asked about filesystem, contained and Workspace. Tutor demonstrated the shared directory boundary locally. Per-invocation root design pending. No level change.
- 13 learner unsure about per-request roots, asked about search and compared skills with Claude and Codex skill directories. Tutor supplied resolver and demonstrated isolated roots and stale BM25 search results. No independent implementation or level change.
- 13 learner requested passive completion followed by a final check. Tutor demonstrated shared index exposure, an isolated command and workspace lifecycle. Browser, computer and LSP overview only. Exit check pending. No level change.
- 13 final PDF design check. Learner proposed authenticating the user and selecting their individual isolated workspace. Correct identity binding. Execution and storage lifetimes still unassessed. No level change.
- 13 learner chose the user's isolated workspace filesystem for the report after sandbox teardown. Tutor clarified persistent backing storage. Guided 3/5 based on path control, N39 edit, recalled identity binding and the persistence check. Review in 17 and 18. See evidence/13.md.
- 14 learner described when to use cite-notes and specified retrieval of relevant evidence with source IDs. Tutor applied the description and verified live loading, native lookup and two citations. First check only. No level change.
- 14 learner correctly placed the tool catalog, descriptions and input/output schemas on the MCP server and answer formatting in the calling agent. Tutor demonstrated the server executing search and returning structured results using local stdio and DeepSeek. Authorization transfer pending. No level change.
- 14 learner assigned authentication and authorization enforcement to the server and inferred a request credential from the Notion example. Tutor explained delegated tokens and traced when MCP definitions and tool results reached DeepSeek. Dynamic catalog refresh recall pending. No level change.
- 14 learner predicted the search/load/call sequence and risk of unnecessary searches. Live 500-tool catalog illustrated both over-searching and direct answering under different instructions. No level change.
- 14 learner unsure how to optimize frequent tools. Tutor demonstrated 5 direct plus 495 searchable and verified 6 initial definitions with a local fixture. No independent design credit or rating change.
- 14 learner correctly attributed missing exportPDF to a stale listTools snapshot used by the processor. Protocol selection check pending. No rating change.
- 14 learner selected A2A for remote agent execution. Guided 3/5 based on skill description, server/client reasoning, spontaneous Notion credential analogy and later catalog recall. Review ACP selection in 21 and authorization in 17. See evidence/14.md.
