# Mindora AI — Development Phases

**Status:** Proposed roadmap. Scope and sequencing will be reviewed as the product evolves.

## Phase 0 — Project foundation

**Status:** Complete (verified with `typecheck`, `lint`, `build`, `test`, and `format:check`).

**Objective:** Establish a clean, maintainable project.

Deliverables:
- [x] Repository and application scaffold.
- [x] Seven project documents.
- [x] Formatting, linting and type checking.
- [x] Environment-variable conventions.
- [x] Basic test setup.
- [x] README and local development instructions.

Completion criteria:
- [x] Project installs and starts locally.
- [x] Type check, lint and initial tests pass.
- [x] No secrets are committed.
- [x] Documentation matches the scaffold.

## Phase 1 — Core learning foundation

**Status:** In progress — Phase 1 Tasks 1–8 complete (local-first frontend foundations).

**Objective:** Deliver the first useful learning loop.

Deliverables:
- [x] Task 1: Application architecture, routing (`/`, `/workspace/*`), and responsive `PublicLayout` / `WorkspaceLayout`.
- [x] Task 2: Student Workspace overview (`/workspace`) with welcome section, AI Tutor entry card, subject discovery entry, quick actions, and honest empty states.
- [x] Task 3: Subject and Topic Discovery (`/workspace/subjects`, `/workspace/subjects/:subjectId`) with typed starter catalogue, client-side search, curriculum entry placeholder, topic selection, and Tutor query-param handoff.
- [x] Task 4: Free Learning Resources Hub (`/workspace/library`, `/workspace/video-courses`, `/workspace/saved`) with grouped sidebar navigation, verified official provider links, search/filters, and local-device saving.
- [x] Task 5: Readiness Pathways Foundation (`/workspace/pathways`, `/workspace/pathways/:pathwayId`) with 6 starter pathways, ordered milestones, evidence-based readiness rules, and sanitized local-device persistence.
- [x] Task 6: My Learning Space (`/workspace/space/*`) with Overview, My Notes, Saved Explanations, Study Collections, Revision Space, and Learning History persisted locally with schema validation.
- [x] Task 7: AI Tutor Interface Foundation (`/workspace/tutor`) with teaching modes, subject/topic/level context, local conversation CRUD, message composer, Learning Space bridge, and disabled multimodal controls (no AI provider connected).
- [x] Task 8: Practice & Assessments Foundation (`/workspace/practice`) with 14 starter questions across 7 subjects, Practice Session and Assessment modes, submitted `AnswerEvidence` persistence, and Learning Space integration.
- [ ] Student profile and onboarding foundation.
- [ ] Subject/topic catalogue with curriculum and flexible discovery concepts.
- [ ] Tutor conversation interface.
- [ ] Server-side AI gateway and text tutoring.
- [ ] Basic context assembly and conversation persistence, subject to privacy design.

Completion criteria:
- Learner can select or enter a topic and ask a question.
- Tutor responds using relevant context.
- Errors and provider unavailability are handled.
- API credentials remain server-side.

## Phase 2 — Core Learning Engine, backend & active teaching

**Status:** In progress — Phase 2 Tasks 1–3 complete.

**Objective:** Connect Mindora's local-first modules to a secure backend, provider-independent AI Gateway, and active teaching/practice workflows.

Deliverables:
- [x] Task 1: Learning Engine Architecture & Technical Blueprint (module integration contracts, `LearningContext`, AI Gateway design, database/migration strategy, adaptive rules, security review, and Mermaid diagrams).
- [x] Task 2: Backend Foundation (`server/` Node.js + TypeScript modular REST API, `GET /api/v1/health`, env validation, security headers/CORS, request validation, privacy-safe logger, and `db`/`auth` boundary abstractions).
- [x] Task 3: Database Architecture & Persistence Foundation (provider-independent PostgreSQL via `pg`, 5 ordered SQL migrations in `server/db/migrations/` with one student profile per account, `withTransaction` / `withUserScope` RLS boundary, and optional `docker-compose.yml`).
- [x] Focused MVP: Binary Search Interactive Tutor (`/workspace/binary-search`) with zero-based interactive array visualiser, deterministic rule-based guided demo tutor (3 turns, 2 hints, 1 clarification), isolated local React state, and full unit/UI tests.
- [x] Custom Binary Search Playground (`/workspace/binary-search/playground`) with strict ascending-integer validation, quick presets, duplicate-value notice, target-not-found state, `O(log n)` / `O(1)` complexity summary, deterministic step-by-step trace log, and unit/UI + browser verification.
- [x] Creator Learning Hub (`/workspace/video-courses`) expanding Free Video Resources with 17 curated, URL-verified YouTube playlists/collections from Apna College, CodeWithHarry, Magnet Brains (Class 12 CBSE), and Mohit Tyagi / Competishun, with creator/subject/level filters, `Watch Playlist` external links, and `localStorage` save/unsave support.
- [x] First Real Gemini AI Integration: server-side `@google/genai` adapter (`gemini-2.5-flash` configurable via `GEMINI_MODEL` and `GEMINI_API_KEY`), `POST /api/v1/tutor/binary-search` with request/context validation, 15s timeout, rate limiting, and `Live Gemini AI` mode in `BinarySearchTutorPage` alongside deterministic Demo Mode.
- [ ] Authentication & database connection (profile isolation & live migration).
- [ ] Provider-independent server-side AI Gateway and live text tutoring integration.
- [ ] Local-to-account migration flow (`localStorage` → PostgreSQL) with explicit user consent.
- [ ] Teaching strategies, structured response contracts, and progressive hints.
- [ ] Basic interactive visual components and server-persisted practice evidence.

Completion criteria:
- Learner can sign in (or migrate local study data), select a topic/pathway, and receive live, schema-validated AI tutoring.
- Assessment evidence is persisted server-side and distinguishable from activity.
- Provider credentials remain strictly server-side; timeouts, quotas, and errors are handled cleanly.

## Phase 3 — Adaptive learning

**Objective:** Personalise teaching and recommendations.

Deliverables:
- Learner context model.
- Topic prerequisites and learning objectives.
- Evidence-based progress summaries.
- Adaptive explanation and difficulty selection.
- Recommended next steps and learner controls.

Completion criteria:
- Recommendations use recorded evidence and explain their rationale.
- Learners can change goals and ignore recommendations.
- No unsupported mastery claims.

## Phase 4 — Workspace and source intelligence

**Objective:** Connect learning to the learner's own materials.

Deliverables:
- Notes, bookmarks and saved explanations.
- Curated learning library.
- Secure document upload and processing.
- Retrieval with source-aware answers.
- Learning history and revision support.

Completion criteria:
- Access controls apply to every stored file and derived chunk.
- Unsupported or unreadable content is reported honestly.
- Learners can manage saved materials.

## Phase 5 — Multimodal learning

**Objective:** Expand supported input and output modes.

Deliverables:
- Voice input and transcription.
- Spoken tutor responses.
- Image-based questions.
- Improved visual explanations and simulations.

Completion criteria:
- Clear consent and controls for microphone use.
- File and media validation.
- Accessible alternatives for audio and visual content.

## Phase 6 — Expansion and hardening

**Objective:** Expand coverage and prepare for broader use.

Deliverables:
- More subjects and curricula.
- Additional languages.
- Richer practice and simulations.
- Performance, accessibility and security reviews.
- Usage controls, monitoring and deployment improvements.

Completion criteria:
- Release checklist passes.
- Privacy, security and operational risks are reviewed.
- Documentation and support guidance are current.

## Roadmap governance

- Each phase is broken into small, testable tasks.
- Dependencies are resolved before downstream implementation.
- A phase is not complete merely because its UI exists.
- Record scope changes and decisions in `Memory.md` and the relevant specification.
