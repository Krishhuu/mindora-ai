# Mindora AI — Technical Architecture & Phase 2 Blueprint

**Status:** Phase 2 Technical Blueprint (architecture and contracts defined; backend, database, and AI provider integrations remain unimplemented).

## 1. Architecture principles

- Modular boundaries with explicit service responsibilities (modular monolith on the backend, feature-sliced on the frontend).
- AI provider independence behind a server-side AI Gateway; zero provider credentials in browser code.
- Structured `LearningContext` rather than relying solely on raw chat history.
- Evidence-based personalisation: opening content never implies mastery; readiness advances only from submitted, validated evidence.
- Source-aware retrieval for curated and learner-uploaded material, treating uploaded content as untrusted data.
- Application code—never the model—enforces permissions, quotas, rate limits, and workflow state.
- Local-first Phase 1 `localStorage` schemas must remain clean and idempotent for future migration to account-based persistence.

## 2. Logical system & Learning Engine

The **Learning Engine** is not a single monolithic class; it is the coordinated backend domain layer (composed of cohesive services) that keeps `LearningContext`, `Readiness Pathways`, `Practice & Assessments`, `AI Tutor`, `My Learning Space`, `My Materials`, and `Learning Progress` consistent.

### Responsibility split

| Layer | Responsibilities |
|---|---|
| **Frontend (React + TypeScript + Vite)** | Rendering UI, theme management, local-first draft/UI state, client-side input hygiene, optimistic/loading/error states, and calling versioned REST endpoints. |
| **Backend API (Node.js + TypeScript)** | Authentication verification, rate limiting, input validation, authorisation/ownership enforcement, Learning Context assembly, evidence recording, and orchestrating calls to the AI Gateway. |
| **AI Gateway (Server-side module)** | Provider abstraction, prompt/teaching-strategy templates, bounded context injection, schema validation of model outputs, timeouts/retries, token/cost accounting, and privacy-safe operational logging. |
| **Database & Object Storage (PostgreSQL + Private Bucket)** | Source-of-truth persistence for profiles, conversations, notes, collections, practice attempts, `AnswerEvidence`, pathway progress, and document metadata/chunks with Row-Level Security (RLS). |

### Component diagram

```mermaid
flowchart TB
  subgraph Client["Web Client (React + TypeScript)"]
    UI["Workspace & Public UI"]
    LocalCache["Local Prototype Storage (Phase 1 Migration Source)"]
  end

  subgraph Backend["Backend Modular Monolith (Node.js + TypeScript)"]
    AuthMW["Auth & Rate-Limit Middleware"]
    ContextSvc["Learning Context Assembler"]
    TutorSvc["Tutor Service"]
    PracticeSvc["Practice & Evidence Service"]
    PathwaySvc["Readiness Pathway Service"]
    SpaceSvc["Learning Space Service"]
    DocSvc["Document & Material Service"]
    ProgressSvc["Progress & Recommendation Service"]
    AIGateway["Provider-Independent AI Gateway"]
  end

  subgraph Storage["Data & External Providers"]
    PG[("PostgreSQL (+ optional pgvector)")]
    ObjStore[("Private Object Storage")]
    AIProvider["External AI Provider (e.g. Gemini - Pending)"]
  end

  UI --> AuthMW
  LocalCache -. "One-time migration" .-> AuthMW
  AuthMW --> ContextSvc
  AuthMW --> TutorSvc
  AuthMW --> PracticeSvc
  AuthMW --> PathwaySvc
  AuthMW --> SpaceSvc
  AuthMW --> DocSvc
  AuthMW --> ProgressSvc

  TutorSvc --> ContextSvc
  TutorSvc --> AIGateway
  PracticeSvc --> PathwaySvc
  PracticeSvc --> ProgressSvc
  AIGateway --> AIProvider

  ContextSvc --> PG
  TutorSvc --> PG
  PracticeSvc --> PG
  PathwaySvc --> PG
  SpaceSvc --> PG
  ProgressSvc --> PG
  DocSvc --> PG
  DocSvc --> ObjStore
```

### Main data flows

```mermaid
flowchart LR
  Subjects["Subjects & Topics"] -->|"subjectId, topicId"| Context["LearningContext"]
  Pathways["Readiness Pathways"] -->|"pathwayId, milestone, criteria"| Context
  Materials["My Materials"] -->|"permitted chunk refs"| Context
  Context -->|"bounded context"| Tutor["AI Tutor & Gateway"]
  Tutor -->|"Save explanation / note"| Space["My Learning Space"]
  Practice["Practice & Assessments"] -->|"AnswerEvidence"| Pathways
  Practice -->|"AnswerEvidence"| Progress["Learning Progress"]
  Practice -->|"Save explanation / revision"| Space
  Resources["Free Learning Resources"] -->|"bookmark ref"| Space
```

## 3. Module integration contracts

Every integration crosses explicit module boundaries with validation and ownership rules.

| # | Source → Destination | Data transferred | Expected behaviour | Validation & error handling | Data ownership |
|---|---|---|---|---|---|
| 1 | **Student Workspace → Tutor / Subjects / Practice / Pathways** | Route navigation + optional `subjectId`, `topicId` query params | Opens target workspace pre-scoped to selected focus | Validate IDs against catalogue; fall back gracefully to open exploration if unknown | Client router / URL state |
| 2 | **Subjects & Topics → AI Tutor** | `subjectId`, `topicId`, `learningLevel` | Scopes `TutorContext` and displays `"Selected focus"` | Verify `subjectId` and `topicId` exist in catalogue; reject/ignore unknown IDs without crashing | Subject Catalogue |
| 3 | **Practice & Assessments → Readiness Pathways** | `AnswerEvidence` (`id`, `questionId`, `subjectId`, `topicId`, `isCorrect`, `timestamp`) | Updates only **enrolled** pathways matching `(subjectId, topicId)`; deduplicates by `evidence.id`; 1 correct → `In progress`, ≥2 distinct correct (latest correct) → `Demonstrated`, latest incorrect → `Needs revision` | Validate `questionId`, `subjectId`, `topicId`; ignore unrelated topics or duplicate `evidence.id`; never crash if storage unavailable | Practice owns `AnswerEvidence`; Pathways owns `PathwayProgressRecord` |
| 4 | **Practice & Assessments → My Learning Space** | Question prompt, explanation, `subject`, `topic` | Creates `StudyNote` and optionally adds to `"Practice Revision"` `RevisionList`; records `note_created` in `LearningHistory` | Validate non-empty title/content; handle missing revision list by creating one safely | Learning Space owns notes & revision lists |
| 5 | **AI Tutor → My Learning Space** | `TutorMessage` (`role`, `content`), `TutorContext` | `"Save as note"` creates `StudyNote`; `"Save explanation"` creates `SavedExplanation` (`sourceType: 'tutor'`) **only** for real `assistant` messages | Reject non-assistant messages for `SavedExplanation`; validate non-empty content | Tutor owns conversations; Learning Space owns saved artefacts |
| 6 | **Free Learning Resources → My Learning Space (Saved Resources)** | `resourceId` reference only | Toggles bookmark in `mindora-saved-resources` (or future `saved_resources` table); `StudyCollection` references `resourceId` without duplicating catalogue metadata | Validate `resourceId` against `RESOURCE_CATALOGUE`; strip stale IDs | Resource Catalogue owns provider metadata; Learning Space owns bookmark refs |
| 7 | **My Materials → AI Tutor (Planned Phase 4)** | `documentId[]`, extracted `DocumentChunk[]` | Retrieves only chunks owned by authenticated user and matching active subject/topic; injects as untrusted reference context with citations | Verify user ownership (`user_id`); enforce max chunk count/tokens; if unreadable/empty, inform user honestly | Document Service owns files & chunks |
| 8 | **Practice & Pathways → Learning Progress** | Aggregated `AnswerEvidence`, `AssessmentAttempt`, `PathwayProgressRecord` | Summarises topics studied, assessment scores, and items needing revision without inflating mastery | Distinguish activity count from demonstrated evidence; show empty state when `evidence.length === 0` | Progress Service (read-only projection) |
| 9 | **Student Workspace ↔ Theme** | `ThemePreference` (`dark`, `light`, `warm`, `system`) | Applies `data-theme` pre-paint and persists preference locally on device (`mindora-theme`) | Validate against allowed enum; default to `system` | Device-local preference (not synced to backend) |

### Shared TypeScript contract examples (blueprint only)

```typescript
export interface LearningContext {
  studentProfileId?: string; // Required once auth is enabled; omitted in Phase 1 local mode
  educationLevel: 'School' | 'College & University' | 'Independent';
  subjectId?: string;
  topicId?: string;
  curriculumRef?: {
    levelId: string;
    curriculumId: string;
    courseId: string;
  };
  activePathwayId?: string;
  learningGoal?: string;
  teachingMode: 'explain' | 'solve' | 'step-by-step' | 'quiz' | 'summarise';
  recentEvidenceSummary?: {
    totalAttempts: number;
    needsRevisionTopicIds: string[];
  };
  materialRefs?: readonly string[]; // Permitted document IDs only
}
```

## 4. Learning Context architecture

- **Required vs. optional fields:**
  - *Required for AI Tutor requests:* `teachingMode`, `educationLevel`, and authenticated `studentProfileId` (once auth is live).
  - *Optional:* `subjectId`, `topicId`, `curriculumRef`, `activePathwayId`, `learningGoal`, `recentEvidenceSummary`, `materialRefs` (when omitted, the tutor operates in open exploration mode).
- **Stale or conflicting context resolution:**
  - If `topicId` does not belong to `subjectId`, drop `topicId` and preserve `subjectId`.
  - If `subjectId` or `activePathwayId` no longer exists in the catalogue, clear the stale reference and notify the client cleanly rather than throwing `500`.
  - If URL query parameters (`?subject=...&topic=...`) conflict with an older conversation's stored context, the explicit user navigation intent updates the active thread context on confirmation or starts a scoped thread.

## 5. AI Gateway architecture

The **AI Gateway** is a server-side module isolating all LLM provider communication.

- **Security boundary:** Provider API keys exist only in server environment variables or a secret manager (`AI_API_KEY`, never `VITE_*`).
- **Provider abstraction:**

```typescript
export interface AiTutorRequest {
  requestId: string;
  conversationId: string;
  userId: string;
  message: string;
  context: LearningContext;
  historyWindow: readonly { role: 'user' | 'assistant'; content: string }[];
}

export interface AiTutorResponse {
  requestId: string;
  provider: string;
  model: string;
  content: string;
  teachingModeUsed: LearningContext['teachingMode'];
  sourceCitations: readonly { sourceType: 'curriculum' | 'document'; id: string; label: string }[];
  uncertaintyFlag?: boolean;
  usage: { inputTokens: number; outputTokens: number };
}
```

- **Timeouts, retries, and failure handling:**
  - Hard request timeout (e.g. 25s–30s) per provider call.
  - Bounded retries (max 1–2 retries with exponential backoff) only on transient `429`/`503` network errors, never on `400` validation errors.
  - Safe fallback envelope returned to client on provider failure (`{ error: { code: 'AI_UNAVAILABLE', message: '...' } }`) without stack traces or internal prompts.
- **Token, quota, and context window controls:**
  - Enforce per-request max input length, bounded `historyWindow` (e.g. last 10–12 turns + structured `LearningContext`), and per-user daily/hourly usage quotas in application code.
- **Streaming:** Future SSE (`text/event-stream`) endpoint capability on `/api/tutor/messages` once text tutoring is stable; non-streaming validated JSON responses first to guarantee output schema validation.
- **Privacy-safe logging:** Log `requestId`, `userId` (hashed or internal UUID), `provider`, `model`, `latencyMs`, `statusCode`, and token counts; redact or omit raw student messages and uploaded document text from operational logs.
- **Provider evaluation:** Google Gemini is the primary candidate for initial evaluation behind the `AiProviderAdapter` interface, with no vendor lock-in.

### AI request lifecycle

```mermaid
sequenceDiagram
  actor Student
  participant Client as Web Client
  participant API as Backend API
  participant Context as Context Assembler
  participant Gateway as AI Gateway
  participant Provider as External AI Provider

  Student->>Client: Submit question + TeachingMode
  Client->>API: POST /api/tutor/messages
  API->>API: Authenticate user & check rate limit / quota
  API->>API: Validate input length & schema
  API->>Context: Assemble LearningContext & permitted material chunks
  Context-->>API: Validated bounded context
  API->>Gateway: Execute teaching prompt
  Gateway->>Provider: Server-side API call (with timeout)
  alt Provider succeeds
    Provider-->>Gateway: Raw model output
    Gateway->>Gateway: Validate output schema & safety constraints
    Gateway-->>API: Structured AiTutorResponse + token usage
    API-->>Client: 200 OK (validated response + citations)
  else Provider timeout or error
    Provider-->>Gateway: Error / timeout
    Gateway-->>API: Typed AI_UNAVAILABLE error
    API-->>Client: 503 Safe error envelope
  end
```

## 6. Database and persistence strategy

### Evaluation: PostgreSQL + Supabase

- **PostgreSQL** is recommended as the primary relational database because Mindora's core entities (profiles, curricula, pathways, practice attempts, `AnswerEvidence`, notes, collections) are strongly relational and require transactional integrity and strict ownership queries.
- **Supabase (Auth + Postgres + Storage)** is recommended as a candidate managed platform for Phase 2+ because it provides PostgreSQL, Row-Level Security (RLS), managed authentication, and private object storage in one cohesive stack. Alternative: self-hosted Node.js + Postgres + S3-compatible storage + Auth.js/Clerk if vendor independence is prioritised.

### Core entity groups (for future migrations)

- **Identity:** `users`, `student_profiles` (one profile per account via `UNIQUE (user_id)`)
- **Catalogue:** `subjects`, `curricula`, `courses`, `topics`, `concepts`, `prerequisites`
- **Tutor:** `tutor_conversations`, `tutor_messages`
- **Practice & Evidence:** `practice_questions`, `practice_sessions`, `assessment_attempts`, `answer_evidence`
- **Pathways:** `readiness_pathways`, `pathway_enrollments`, `pathway_topic_readiness`
- **Learning Space:** `study_notes`, `saved_explanations`, `study_collections`, `collection_items`, `revision_lists`, `revision_items`, `learning_activities`, `saved_resources`
- **Documents:** `documents`, `document_chunks`
- **Platform:** `ai_usage_events`, `safety_events`

### `localStorage` → Account-based migration path

Phase 1 stores data in 13 validated `localStorage` keys. Exact mapping to PostgreSQL tables (`server/db/migrations/0001`–`0004`):

| `localStorage` key | Category | Target PostgreSQL table(s) |
|---|---|---|
| `mindora-theme` | Device preference | Remains device-local (not migrated) |
| `mindora-saved-resources` | Student-owned ref | `saved_resources` |
| `mindora-pathway-progress` | Student-owned readiness | `pathway_enrollments`, `pathway_topic_readiness`, `applied_pathway_evidence` |
| `mindora-study-notes` | Student-owned artefact | `study_notes` |
| `mindora-saved-explanations` | Student-owned artefact | `saved_explanations` |
| `mindora-study-collections` | Student-owned artefact | `study_collections`, `collection_items` |
| `mindora-revision-lists` | Student-owned artefact | `revision_lists`, `revision_items` |
| `mindora-learning-history` | Historical activity | `learning_activities` |
| `mindora-tutor-conversations` | Student-owned dialogue | `tutor_conversations`, `tutor_messages` |
| `mindora-tutor-draft` | Temporary device draft | Remains client-only (not migrated) |
| `mindora-practice-sessions` | Historical session | `practice_sessions`, `submitted_answers` |
| `mindora-assessment-attempts` | Historical attempt | `assessment_attempts`, `submitted_answers` |
| `mindora-answer-evidence` | Historical evidence | `answer_evidence` |

When authentication is introduced:
1. Client detects unmigrated local records on first sign-in and prompts the user: *"Import local study data from this device into your account?"*
2. Client sends validated payloads to an idempotent `/api/migration/import` endpoint.
3. Server re-validates all schemas, assigns ownership (`user_id` from session, never client-supplied), deduplicates by stable IDs, and marks local keys as migrated.

## 7. Adaptive learning architecture

Mindora separates **activity** from **demonstrated understanding**:

| Signal | Meaning | Effect on Readiness |
|---|---|---|
| **Topic exposure** | Opening a subject, pathway, or reading an explanation | `0` effect on readiness |
| **Practice attempt** | Submitting an answer in Practice mode | Creates `AnswerEvidence`; 1st correct → `In progress` |
| **Incorrect answer** | Submitting an incorrect answer in Practice or Assessment | Sets topic to `Needs revision` |
| **Repeated demonstrated performance** | ≥2 distinct correct submissions on a topic with latest correct | Eligible for `Demonstrated` |
| **Assessment evidence** | Submitting answers in Assessment mode without hints | Weighted higher in future recommendation explanations |

Recommendations (Phase 3+) will be generated by inspecting `Needs revision` topics, prerequisite gaps, and enrolled pathway milestones, always surfacing a human-readable rationale (e.g., *"Recommended because your last Physics — Motion & Mechanics check needed revision"*) and allowing the learner to override or ignore them.

### Practice evidence to pathway progress lifecycle

```mermaid
sequenceDiagram
  actor Student
  participant Practice as Practice & Assessments
  participant Evidence as AnswerEvidence Store
  participant Sync as Pathway Evidence Sync
  participant Pathways as Readiness Pathways

  Student->>Practice: Submit answer for question (subjectId, topicId)
  Practice->>Practice: Evaluate correctness
  Practice->>Evidence: Persist AnswerEvidence (only on submission)
  Practice->>Sync: syncEvidenceToEnrolledPathways(evidence)
  Sync->>Pathways: Load enrolled pathways
  alt Pathway enrolled & topic matches (subjectId, topicId) & !duplicate(evidence.id)
    Sync->>Sync: Derive topic state (incorrect -> Needs revision; 1 correct -> In progress; >=2 correct -> Demonstrated)
    Sync->>Pathways: Update topicStates, evidenceCount, appliedEvidenceIds
  else Unenrolled pathway or unrelated topic or duplicate ID
    Sync-->>Practice: No-op (excluded safely)
  end
```

## 8. Document and material processing (Phase 4 blueprint)

1. **Upload & validation:** Client requests a signed upload URL; backend verifies file size, MIME type, and magic bytes (allowlist: PDF, plain text/markdown initially).
2. **Private storage:** Store in a private object bucket scoped to `user_id`; never public URLs.
3. **Extraction & chunking:** Isolated worker/service extracts text, splits into bounded chunks, and tags optional `subjectId`/`topicId` metadata.
4. **Access-controlled retrieval:** Queries filter strictly by `owner_id = auth.uid()` before any text enters the AI Gateway.
5. **Prompt-injection defence:** Extracted document text is wrapped as untrusted quoted source data in prompts; instructions inside documents cannot override system rules.

### Document processing lifecycle

```mermaid
flowchart LR
  Upload["Client Upload Request"] -->|"Auth + MIME + Size Check"| SignedURL["Signed Private Bucket Upload"]
  SignedURL --> Quarantine["Validation & Magic-Byte Check"]
  Quarantine -->|"Valid"| Extract["Isolated Text Extraction"]
  Quarantine -->|"Invalid / Unsafe"| Reject["Mark Failed & Notify User"]
  Extract --> Chunk["Chunking & Metadata Tagging"]
  Chunk --> DB[("PostgreSQL + RLS (+ optional pgvector)")]
  DB -->|"Owner-filtered Retrieval"| AIGateway["AI Gateway (Untrusted Data Framing)"]
```

## 9. Technology evaluation

| Technology | Decision / Status | Rationale | Alternatives considered |
|---|---|---|---|
| **React + TypeScript + Vite** | **Confirmed (Implemented)** | Strong type safety, fast build/dev loop, modular component ecosystem | Next.js (unnecessary SSR complexity for an authenticated SPA workspace) |
| **Node.js + TypeScript (REST)** | **Recommended** | Shared TypeScript types between client and server; straightforward modular monolith | Python/FastAPI (strong for ML, but adds dual-language overhead before needed) |
| **PostgreSQL** | **Recommended** | Relational integrity for evidence, pathways, notes, and RLS isolation | MongoDB (weaker relational guarantees for curriculum/evidence graphs) |
| **Supabase Auth & Storage** | **Under evaluation** | Integrated Postgres, RLS, Auth, and private Storage reduces ops overhead | Clerk/Auth0 + AWS RDS + S3 (more moving parts for MVP) |
| **Google Gemini (via AI Gateway)** | **Candidate for evaluation** | Multimodal capabilities (text, image, audio) align with Mindora's roadmap behind a provider-agnostic adapter | OpenAI / Anthropic (supported via same `AiProviderAdapter` contract) |
| **pgvector** | **Deferred until Phase 4** | Only needed when document chunk retrieval outgrows keyword/metadata filtering | Dedicated vector DB (Pinecone/Qdrant — premature operational overhead) |

## 10. Architecture review & open decisions

### Identified risks and architectural gaps

1. **Database, auth & AI provider not yet connected:** Phase 2 Task 2 established the Node.js + TypeScript modular REST API foundation (`server/` with `GET /api/v1/health`, env validation, security headers, CORS, body size limits, privacy-safe logging, and `db`/`auth` boundary abstractions), while all 13 `localStorage` stores remain single-device prototypes until PostgreSQL, Supabase Auth, and the AI Gateway are connected.
2. **Data ownership boundary:** `AnswerEvidence` is owned by Practice, while `PathwayProgressRecord` is owned by Pathways; the `pathwayEvidenceSync` boundary must remain one-way (`Practice -> Pathways`) to avoid circular writes.
3. **Bundle size note:** Phase 1 client build (`~514 kB` JS) triggered Vite's >500 kB chunk warning; route-based `React.lazy` code-splitting should be introduced in Phase 2/3.
4. **Unnecessary complexity avoided:** No state-management library (Redux/Zustand), no rich-text editor dependency, no vector DB, and no microservices are added before justified.

### Confirmed vs. unresolved decisions

- **Confirmed:** React + TypeScript + Vite + Tailwind CSS + Lucide React; local-first Phase 1 modules; evidence-based readiness rules; provider-independent server-side AI Gateway design; external-only resource hub.
- **Unresolved (requiring explicit approval before Phase 2 implementation):**
  1. Final backend runtime & hosting target (Node.js/TypeScript on managed PaaS vs. serverless).
  2. Authentication provider & minor/school-student guardian consent model (Supabase Auth vs. alternative).
  3. Initial AI provider/model selection (e.g. Gemini) and monthly token/cost budget.
  4. Initial supported curricula/boards for the Curriculum Engine.
  5. Document upload size limits, allowed formats, and retention/deletion SLA.

## 11. Current client routing and repository structure

The web client separates the public experience from the student workspace using `react-router-dom` (`src/app/router.tsx`):

- **`PublicLayout`** (`src/app/layouts/PublicLayout.tsx`): `/` (`LandingPage`), `*` (`NotFoundPage`).
- **`WorkspaceLayout`** (`src/app/layouts/WorkspaceLayout.tsx`) with grouped sidebar navigation (`src/components/navigation/WorkspaceNav.tsx`):
  - `/workspace` — `WorkspaceOverviewPage`
  - `/workspace/binary-search` — `BinarySearchTutorPage` (Focused MVP interactive Binary Search visualiser & deterministic demo tutor, local React state isolated from guest `localStorage`)
- `/workspace/binary-search/playground` — `CustomPlaygroundPage` (Custom Binary Search Playground with strict ascending-integer validation, presets, `ArrayVisualiser` with complexity summary, and deterministic step-by-step trace log)
  - `/workspace/tutor` — `TutorPage` (Phase 1 Task 7 local foundation)
  - `/workspace/pathways` & `/workspace/pathways/:pathwayId` — `PathwaysPage` & `PathwayDetailPage`
  - `/workspace/subjects` & `/workspace/subjects/:subjectId` — `SubjectsPage` & `SubjectDetailPage`
  - `/workspace/practice` — `PracticePage` (practice sessions, assessments, `AnswerEvidence`, and `pathwayEvidenceSync`)
  - `/workspace/space/*` — `LearningSpaceLayout` with `SpaceOverviewPage`, `SpaceNotesPage`, `SavedExplanationsPage`, `StudyCollectionsPage`, `RevisionSpacePage`, `LearningHistoryPage`
  - `/workspace/saved` — `SavedResourcesPage`
  - `/workspace/materials` — `MaterialsPage` (placeholder)
  - `/workspace/library` — `LibraryPage`
  - `/workspace/video-courses` — `VideoCoursesPage`
  - `/workspace/notes` — `NotesPage` (preserved legacy route)
  - `/workspace/progress` — `ProgressPage` (placeholder)
  - `/workspace/settings` — `SettingsPage` (placeholder)
