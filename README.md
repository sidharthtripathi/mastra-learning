# Mastra in one day — Codex learning repository

A strict, resumable, hands-on route with 22 modules (530 planned active minutes), official reference URLs, evidence-based progress, and a side-question lane. No app dependencies or model credentials are installed yet.

## Launch
```bash
cd mastra-learning
# install skills locally, choosing Codex if prompted
npx skills add janestreet/agent_skills --skill socratic-tutor
npx skills add mastra-ai/skills --skill mastra
python3 scripts/progress.py status
# optional: warm docs cache for first module
python3 scripts/fetch_docs.py 00
codex
```
If a skill is already installed, don't reinstall. Confirm Codex sees both; if it doesn't, follow its current skills configuration. Use a current Codex CLI that supports project-scoped custom agents. Paste START.md as the initial prompt (or ask Codex to read it). Install choices are user-controlled; inspect third-party skills before trust.

## Resume
Open the repo root in a fresh Codex session and say `Resume from state/resume.md using AGENTS.md. Run progress status; do not restart the course.` Use the same files after compaction. No dependence on a single conversation.

Read AGENTS.md and state/resume.md.
Recover my progress and continue from where we left off.


## Docs
`python3 scripts/fetch_docs.py 05` downloads module 05 official references to `references/cache/`; `all` fetches all unique pages (optional; don't stuff them into the model context). The bundle ships URLs and fetch script, not downloaded docs. Some links may change; on failure use the official index. Blog links may be HTML and are recorded as links only. `reference/build-with-ai` explains package-embedded docs.

## Progress
`python3 scripts/progress.py status` displays the current module; `report` shows coverage and independent levels; `finish --help` and `review --help` list options. The script enforces order and evidence existence, not truth of evidence. The tutor/user verifies actual evidence. No deterministic guarantee an LLM follows instructions; review state regularly.

Side questions: custom `side_tutor` or a separate Codex session outside this repo using `SIDE_TUTOR.md`. Main tutor records queued question only, returns to main lesson.

## References
See `references/SOURCES.md` and individual module files. Research snapshot: 2026-12-14. This course is a curated first-pass curriculum, not official Mastra certification or exhaustive mastery of every AI agent framework.
