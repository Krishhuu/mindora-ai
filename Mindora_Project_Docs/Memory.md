# Mindora AI — Project Memory and Handoff

This file is the concise handoff record for future work. Keep it current.

## 1. Product identity

- Name: **Mindora AI**
- Vision: Adaptive, multimodal AI learning companion for school and college/university students.
- This is a separate project from Opportune 2.0.

## 2. Confirmed decisions

- Hybrid learning experience: AI conversation plus structured workspace.
- Audience: school and college/university students.
- Content organisation: curriculum-based and flexible topic-based learning.
- Teaching materials: curated library and learner-uploaded materials.
- Communication: text, voice and image-based questions.
- Personalisation: adaptive AI.
- Themes: Dark, Light, Warm and System.
- Palette: Obsidian `#171A18`, Amber `#D8A66B`, Warm Ivory `#F1E9DA`, Sage `#A9B6AA`.
- AI visual identity: liquid metallic / fluid sculptural orb.

## 3. Product modules

1. Student Profile and Onboarding
2. AI Personal Tutor
3. Subject and Curriculum Engine
4. Interactive Learning Engine
5. Practice and Assessment Engine
6. Personalised Learning Path Engine
7. Study Workspace
8. Progress and Learning Insights
9. Document and Learning Material Intelligence
10. AI Platform Foundation

## 4. Initial technical direction

Proposed, not yet locked:
- React, TypeScript, Vite and Tailwind CSS.
- Lucide icons, Framer Motion and Three.js/React Three Fiber when justified.
- Node.js and TypeScript backend with REST APIs initially.
- PostgreSQL, with Supabase Auth/Storage under evaluation.
- pgvector when semantic retrieval is needed.
- Provider-independent server-side AI gateway.

## 5. Current project status

**Phase 0 — Project foundation complete.**

Completed in Phase 0:
- Initialised React (`^19.3.1`), TypeScript (`^6.0.3`, strict mode), Vite (`^8.4.1`), Tailwind CSS (`^4.3.5` with `@tailwindcss/vite`), and Lucide React (`^1.87.0`) in the project root.
- Configured ESLint (`^10.16.0`), Prettier (`^3.10.2`), and Vitest (`^5.1.2`) + React Testing Library (`^16.3.3`).
- Established design tokens (`src/styles/tokens.css`, `src/styles/index.css`) for the confirmed brand palette (`#171A18`, `#D8A66B`, `#F1E9DA`, `#A9B6AA`) and theme infrastructure (`Dark`, `Light`, `Warm`, `System`) with pre-paint initialisation in `index.html`.
- Added reusable UI primitives (`Button`, `Card`, `Badge`), `ThemeSwitcher`, `OrbMark`, `AppShell`, and a clean placeholder screen confirming Mindora AI is running.
- Added `.gitignore`, `.env.example`, and `README.md`.
- Note: `src/features/` and `server/` directories were intentionally omitted in Phase 0 to avoid empty folders; they will be created as Phase 1+ modules are implemented.
- Verification run: `npm run typecheck`, `npm run lint`, `npm run build`, `npm test` (2 test files, 7 tests passed), and `npm run format:check` all passed.

Completed in Phase 1, Task 1 (Application architecture and routing):
- Added `react-router-dom` and defined `appRoutes` in `src/app/router.tsx` with `createBrowserRouter` in `src/app/App.tsx`.
- Separated public and student experiences via `src/app/layouts/PublicLayout.tsx` and `src/app/layouts/WorkspaceLayout.tsx` (replacing `src/components/AppShell.tsx`).
- Implemented responsive sidebar and collapsible mobile navigation in `src/components/navigation/WorkspaceNav.tsx` with labelled links (`Overview`, `AI Tutor`, `Subjects`, `Practice`, `Learning Library`, `My Notes`, `Progress`).
- Created reusable `src/components/ui/PlaceholderPage.tsx`, `src/app/NotFoundPage.tsx`, and placeholder feature pages under `src/features/` (`landing`, `dashboard`, `tutor`, `subjects`, `practice`, `library`, `notes`, `progress`).
- Preserved `ThemeProvider` (`Dark`, `Light`, `Warm`, `System`) across both layouts.
- Verification run: `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm test` (3 test files, 18 tests passed), `npm run build`, and `npm run format:check` all passed.

Completed in Phase 1, Task 2 (Student Workspace):
- Replaced the `/workspace` placeholder with the Student Workspace overview (`src/features/dashboard/WorkspaceOverviewPage.tsx`) composed of six focused components under `src/features/dashboard/components/`:
  - `WelcomeSection.tsx`
  - `TutorEntryCard.tsx` (reuses `OrbMark` and links to `/workspace/tutor`)
  - `ContinueLearningSection.tsx` (honest empty state guiding to `/workspace/subjects` and `/workspace/tutor`)
  - `ExploreSubjectsSection.tsx` (links to `/workspace/subjects`)
  - `QuickActions.tsx` (working links to `/workspace/tutor`, `/workspace/subjects`, `/workspace/practice`, `/workspace/library`)
  - `LearningOverview.tsx` (honest empty state linking to `/workspace/progress`)
- Added `tests/workspace.test.tsx` covering workspace sections, empty states, navigation links, responsive mobile menu toggling, and theme switching.
- Verification run: `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm test` (4 test files, 27 tests passed), `npm run build`, and `npm run format:check` all passed.

Completed in Phase 1, Task 3 (Subject and Topic Discovery):
- Added typed subject, topic, and future-ready curriculum hierarchy definitions in `src/features/subjects/types/subject.ts`.
- Created illustrative starter catalogue (`Mathematics`, `Physics`, `Chemistry`, `Biology`, `Computer Science`, `English`, `Economics`) in `src/features/subjects/data/subjects.ts` and pure search/lookup helpers in `src/features/subjects/lib/searchSubjects.ts`.
- Implemented `SubjectsPage.tsx` and `SubjectDetailPage.tsx` under `src/features/subjects/pages/`, plus `CurriculumEntry.tsx`, `SubjectSearch.tsx`, `SubjectCard.tsx`, `SubjectIcon.tsx`, and `TopicList.tsx` under `src/features/subjects/components/`.
- Added `/workspace/subjects/:subjectId` route in `src/app/router.tsx` and updated `src/features/tutor/TutorPage.tsx` to read optional `?subject=...&topic=...` query context.
- Removed the superseded `src/features/subjects/SubjectsPage.tsx` placeholder.
- Added `tests/subjects.test.tsx` covering catalogue structure, case-insensitive subject/topic search, category filtering, no-results state, subject detail, topic selection, and AI Tutor handoff.
- Verification run: `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm test` (5 test files, 34 tests passed), `npm run build`, and `npm run format:check` all passed.

Completed in Phase 1, Task 4 (Free Learning Resources Hub):
- Updated `WorkspaceNav` with grouped sections (`LEARNING`, `MY LEARNING SPACE`, `RESOURCE HUB`, `SETTINGS`) and added placeholder pages for `/workspace/pathways`, `/workspace/space`, `/workspace/materials`, and `/workspace/settings` while preserving all existing routes.
- Created `src/features/resources/` with typed resource definitions (`types/resource.ts`), 13 verified official provider entries (`data/resources.ts`), search/filter helpers (`lib/searchResources.ts`), local-device saved resource helpers (`lib/savedResources.ts`, `hooks/useSavedResources.ts`), `ResourceCard.tsx`, `ResourceFilters.tsx`, and pages `LibraryPage.tsx` (`/workspace/library`), `VideoCoursesPage.tsx` (`/workspace/video-courses`), and `SavedResourcesPage.tsx` (`/workspace/saved`).
- Removed superseded `src/features/library/LibraryPage.tsx`.
- Added `tests/resources.test.tsx` and updated `tests/routing.test.tsx` and `tests/workspace.test.tsx`.
- Verification run: `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm test` (6 test files, 48 tests passed), `npm run build`, and `npm run format:check` all passed.

Completed in Phase 1, Task 5 (Readiness Pathways Foundation):
- Created `src/features/pathways/` with typed pathway, milestone, topic, and evidence-based readiness models (`types/pathway.ts`), 6 starter pathways (`JEE Preparation`, `University Foundations`, `Software Development`, `Data Structures & Algorithms`, `Placement Preparation`, `Subject Mastery`) in `data/pathways.ts`, search and evidence-based readiness helpers (`lib/pathwayHelpers.ts`), sanitized local-device storage (`lib/pathwayStorage.ts`, `hooks/usePathwayProgress.ts`), and UI components/pages (`PathwayCard.tsx`, `PathwayFilters.tsx`, `MilestoneTimeline.tsx`, `PathwaysPage.tsx`, `PathwayDetailPage.tsx`).
- Added `/workspace/pathways/:pathwayId` route in `src/app/router.tsx` and removed the superseded `src/features/pathways/ReadinessPathwaysPage.tsx` placeholder.
- Added `tests/pathways.test.tsx` covering catalogue structure, search/filters, evidence-based readiness rules, localStorage sanitization/malformed JSON handling, detail rendering, and invalid pathway IDs.
- Verification run: `npm run format`, `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm test` (7 test files, 55 tests passed), `npm run build`, and `npm run format:check` all passed.

Completed in Phase 1, Task 6 (My Learning Space):
- Created `src/features/space/` with typed models (`StudyNote`, `SavedExplanation`, `StudyCollection`, `CollectionItemRef`, `RevisionList`, `RevisionItem`, `LearningActivity` in `types/space.ts`), sanitized `localStorage` persistence (`lib/spaceStorage.ts` using keys `mindora-study-notes`, `mindora-saved-explanations`, `mindora-study-collections`, `mindora-revision-lists`, `mindora-learning-history`), state hook (`hooks/useLearningSpace.ts`), `LearningSpaceLayout.tsx`, and 6 pages (`SpaceOverviewPage.tsx`, `SpaceNotesPage.tsx`, `SavedExplanationsPage.tsx`, `StudyCollectionsPage.tsx`, `RevisionSpacePage.tsx`, `LearningHistoryPage.tsx`).
- Wired nested `/workspace/space/*` routes in `src/app/router.tsx` while preserving `/workspace/notes`, `/workspace/saved`, `/workspace/materials`, and all existing routes.
- Removed superseded `src/features/space/LearningSpacePage.tsx` placeholder.
- Added `tests/space.test.tsx` and updated `tests/routing.test.tsx`.
- Verification run: `npm run format`, `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm test` (8 test files, 62 tests passed), `npm run build`, and `npm run format:check` all passed.

Completed in Phase 1, Task 7 (AI Tutor Interface Foundation):
- Created `src/features/tutor/` with typed models (`TutorConversation`, `TutorMessage`, `MessageRole`, `TeachingModeId`, `TutorContext`, `AttachmentMetadata` in `types/tutor.ts`), teaching modes and starter prompts (`data/tutorModes.ts`), sanitized `localStorage` persistence (`lib/tutorStorage.ts` using `mindora-tutor-conversations` and `mindora-tutor-draft`), Learning Space bridge (`lib/tutorLearningSpaceBridge.ts`), `useTutorWorkspace.ts` hook, and modular components (`ConversationSidebar.tsx`, `TutorContextBar.tsx`, `TeachingModeSelector.tsx`, `TutorWelcome.tsx`, `MultimodalControls.tsx`, `MessageComposer.tsx`, `TutorPage.tsx`).
- Explicitly does NOT integrate an AI provider, generate fake assistant replies, or enable voice/image processing (multimodal controls are disabled with coming-soon labels).
- Added `tests/tutor.test.tsx` covering storage sanitization, teaching modes, context selection/clearing, Enter vs Shift+Enter, conversation CRUD, unavailable AI state, and Learning Space note integration.
- Verification run: `npm run format`, `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm test` (9 test files, 68 tests passed), `npm run build`, and `npm run format:check` all passed.

Completed in Phase 1, Task 8 (Practice & Assessments Foundation):
- Created `src/features/practice/` with typed models (`PracticeQuestion`, `SubmittedAnswer`, `AnswerEvidence`, `PracticeSessionRecord`, `AssessmentAttempt` in `types/practice.ts`), 14 starter multiple-choice questions across all 7 subjects (`data/questions.ts`), filtering/evaluation helpers (`lib/practiceHelpers.ts`), sanitized `localStorage` persistence (`lib/practiceStorage.ts` using `mindora-practice-sessions`, `mindora-assessment-attempts`, `mindora-answer-evidence`), Learning Space bridge (`lib/practiceLearningSpaceBridge.ts`), `usePracticeWorkspace.ts`, `PracticeSessionView.tsx`, `AssessmentView.tsx`, `AttemptReviewList.tsx`, and `PracticePage.tsx`.
- Updated `src/app/router.tsx` and removed superseded `src/features/practice/PracticePage.tsx`.
- Added `tests/practice.test.tsx` covering catalogue validation, filtering, practice sessions, assessment scoring, answer evidence creation, malformed storage handling, and Learning Space integration.
- Verification run: `npm run format`, `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm test` (10 test files, 74 tests passed), `npm run build`, and `npm run format:check` all passed.

Completed in Task 8 Final Integration Audit:
- Audited Practice & Assessments (`AnswerEvidence`) against Readiness Pathways (`PathwayProgressRecord`) and found that `AnswerEvidence` was saved locally without updating enrolled pathways and `PathwayTopic` lacked explicit `(subjectId, topicId)` references.
- Added optional `subjectId`/`topicId` links to `PathwayTopic` (`src/features/pathways/types/pathway.ts`, `src/features/pathways/data/pathways.ts`) and optional `appliedEvidenceIds` to `PathwayProgressRecord` (preserving backward compatibility with legacy `localStorage` records in `pathwayStorage.ts`).
- Implemented `syncEvidenceToEnrolledPathways` and `deriveTopicReadinessFromEvidence` in `src/features/practice/lib/pathwayEvidenceSync.ts`, wired into `usePracticeWorkspace.ts` on answer submission:
  - Only enrolled pathways and explicitly matched `(subjectId, topicId)` topics are updated.
  - Deduplicates by `evidence.id` so repeated submissions are never double-counted.
  - Latest incorrect answer sets topic readiness to `Needs revision`.
  - Single correct answer sets `In progress` (never infers `Demonstrated` from one answer); `Demonstrated` requires at least 2 distinct correct submissions with the latest being correct.
- Added `tests/pathwayEvidenceSync.test.ts` (6 tests).
- Verification run: `npm run format`, `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm test` (11 test files, 80 tests passed), `npm run build`, and `npm run format:check` all passed.

Completed in Phase 2, Task 1 (Learning Engine Architecture & Technical Blueprint):
- Authored complete Phase 2 technical blueprint in `Mindora_Project_Docs/Architecture.md` with 5 Mermaid diagrams (Component diagram, Main data flows, AI request lifecycle, Practice evidence to pathway progress lifecycle, Document processing lifecycle).
- Defined explicit module integration contracts across all 9 modules, structured `LearningContext` contract, provider-independent server-side AI Gateway design (with Google Gemini as initial evaluation candidate), PostgreSQL + Supabase Auth/Storage evaluation, `localStorage` → account migration strategy, adaptive learning signal model, and Phase 4 document processing pipeline.
- Updated `PRD.md`, `Rules.md`, `Phases.md`, `Design.md`, `SECURITY.md`, and `Memory.md` (documentation-only task; no application source files modified).

Completed in Phase 2, Task 2 (Backend Foundation):
- Reconciled `localStorage` key inventory from source code: 13 keys total (`mindora-theme`, `mindora-saved-resources`, `mindora-pathway-progress`, `mindora-study-notes`, `mindora-saved-explanations`, `mindora-study-collections`, `mindora-revision-lists`, `mindora-learning-history`, `mindora-tutor-conversations`, `mindora-tutor-draft`, `mindora-practice-sessions`, `mindora-assessment-attempts`, `mindora-answer-evidence`) and corrected `Architecture.md` from 11 to 13.
- Created modular Node.js + TypeScript backend in `server/` (`config/env.ts`, `lib/logger.ts`, `lib/errors.ts`, `lib/http.ts`, `lib/validation.ts`, `middleware/security.ts`, `db/client.ts`, `auth/authBoundary.ts`, `routes/v1/health.ts`, `app.ts`, `index.ts`) using `node:http` with zero new runtime dependencies (added `@types/node` and `tsx` devDependencies).
- Added `tsconfig.server.json`, updated `package.json` scripts (`dev:server`, `build:server`, `test:server`, updated `typecheck`), `.env.example`, and `README.md`.
- Added `server/tests/server.test.ts` (9 tests) covering env validation, JSON body limits, log redaction, auth boundary, `GET /api/v1/health`, CORS, security headers, and 404 envelopes.
- Verification run: `npm run format`, `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm run test:server` (9 tests passed), `npm test` (12 test files, 89 tests passed), `npm run build`, `npm run build:server`, and `npm run format:check` all passed.

Completed in Phase 2, Task 3 (Database Architecture & Persistence Foundation):
- Selected PostgreSQL with `pg` (`^8.x`, `@types/pg`)—zero ORM and zero Supabase-client dependency—so Mindora runs on any standard PostgreSQL instance (local, Docker, or managed).
- Created 5 ordered SQL migrations (`server/db/migrations/0001`–`0005`) plus `server/db/migrations/README.md` covering accounts/profiles (max 5 profiles trigger), academic catalogue & pathways, practice & `answer_evidence` (`ON DELETE RESTRICT`), tutor/learning space/materials metadata, and portable PostgreSQL RLS policies (`app.current_user_id`).
- Implemented `createDatabaseBoundary` in `server/db/client.ts` with `Pool`, parameterised `query`, `withTransaction` (commit/rollback), `withUserScope` (RLS session context), `DatabaseError`, and graceful `not_configured` handling; plus `server/db/migrations.ts` and optional `docker-compose.yml`.
- Added `server/tests/db.test.ts` (5 tests) covering unconfigured DB errors, parameterised queries, transaction commit/rollback, `withUserScope`, and ordered migration validation. Note: live Postgres SQL execution tests were not run against a running DB server (verified via mocked `Pool`/`PoolClient` and SQL migration checks).
- Verification run: `npm run format`, `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm run test:server` (2 test files, 14 tests passed), `npm test` (13 test files, 94 tests passed), `npm run build`, `npm run build:server`, and `npm run format:check` all passed.

Completed in Task 3 Corrections (Simplified Profile Model):
- Simplified `server/db/migrations/0001_accounts_and_profiles.sql` to enforce one student profile per account (`UNIQUE (user_id)`), removing the 5-profile trigger (`enforce_max_profiles_per_user`) and `profile_preferences` table (also removed from `0005_rls_isolation_policies.sql` and `server/db/migrations/README.md`).
- Kept `mindora-theme` strictly device-local (removed its proposed migration to `profile_preferences.theme` from `Architecture.md`).
- Documented Guest Mode (no auto-created profile, local exploration preserved) and Demo Profile (clearly marked sample data, isolated from guest and real user data) across `PRD.md`, `Rules.md`, and `SECURITY.md`.
- Updated `server/tests/db.test.ts` to assert `UNIQUE (user_id)` and removal of the 5-profile trigger and `profile_preferences`.

Completed in Focused MVP (Binary Search Interactive Tutor):
- Created `src/features/binary-search/` with zero-based trace engine (`lib/binarySearch.ts`), deterministic rule-based demo tutor helpers (`lib/demoTutor.ts` with 3-turn, 2-hint, 1-clarification limits), `ArrayVisualiser.tsx`, `GuidedDemoTutor.tsx`, and `BinarySearchTutorPage.tsx`.
- Wired `/workspace/binary-search` in `src/app/router.tsx`, added `"Binary Search Demo"` to `WorkspaceNav.tsx`, and added `"Try Binary Search Demo"` CTA to `TutorEntryCard.tsx`.
- Kept demo state strictly in local React state (never writing to guest `localStorage`) and explicitly labelled demo tutor responses as deterministic rule-based guidance (not a live AI model).
- Added `tests/binarySearch.test.tsx` (6 tests) covering the 3-step trace for finding `31` in `[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target-not-found, boundary cases, Previous/Next/Reset navigation, invalid answers, and 3/2/1 interaction limits.
- Verified in browser on `http://localhost:5173/workspace/binary-search` (all 6 scenarios passed: Step 1 -> Step 2 -> Step 3 success -> Reset -> Hint & incorrect answer -> Reset; latest screenshot at `final_step_10.png`).
- Verification run: `npm run format`, `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm test` (14 test files, 99 tests passed), `npm run build`, `npm run build:server`, and `npm run format:check` all passed.

Completed in Custom Binary Search Playground:
- Added `src/features/binary-search/lib/validateCustomInput.ts` (`CUSTOM_SEARCH_PRESETS` and `validateCustomSearchInput` rejecting empty/non-integer/unsorted inputs while supporting negatives, duplicates, and single-element arrays).
- Generalised `ArrayVisualiser.tsx` to support arbitrary array lengths, target-not-found finished state (`SearchX`), optional `O(log n)` time / `O(1)` auxiliary space complexity summary on finish, and optional `New Search` action.
- Added `BinarySearchModeTabs.tsx` (`Guided Demo` vs `Custom Playground`) and `CustomPlaygroundPage.tsx` wired to `/workspace/binary-search/playground` in `src/app/router.tsx`.
- Added `tests/customPlayground.test.tsx` (5 tests) and verified `npm run format`, `npm run typecheck`, `npm run lint`, `npm test` (15 test files, 104 tests passed), `npm run build`, and `npm run format:check`.
- Verified all 5 playground states in browser on `http://localhost:5173/workspace/binary-search/playground` (custom input, unsorted validation alert, active Step 1 pointers, Step 3 success + complexity, and target-not-found with duplicate notice).

Completed in Creator Learning Hub (Free Video Resources expansion):
- Added `src/features/resources/data/creatorPlaylists.ts` with 4 featured creators (`Apna College`, `CodeWithHarry`, `Magnet Brains`, `Mohit Tyagi / Competishun`) and 17 URL-verified YouTube playlists/collections across `Programming`, `Mathematics`, `Physics`, and `Chemistry`.
- Replaced 3 unavailable/404 Magnet Brains playlist IDs from the initial brief with verified live Magnet Brains Class 12 CBSE playlists (explicitly scoped to CBSE Class 12, not labelled as complete JEE courses).
- Updated `resource.ts`, `searchResources.ts`, `ResourceCard.tsx`, `savedResources.ts`, `SavedResourcesPage.tsx`, `CreatorLearningHubSection.tsx`, and `VideoCoursesPage.tsx` to preserve all 13 existing `RESOURCE_CATALOGUE` entries while adding `YouTube Playlist` cards, `Watch Playlist` external links, creator/subject/level/search filtering, and `localStorage` save/unsave support.
- Added `tests/creatorHub.test.tsx` (4 tests) and verified `npm run format`, `npm run typecheck`, `npm run lint`, `npm test` (16 test files, 108 tests passed), `npm run build`, and `npm run format:check`.
- Verified in browser on `http://localhost:5173/workspace/video-courses` and `/workspace/saved` across desktop (`1280x800`) and mobile (`390x844`) viewports with 0 console errors.

Completed in First Real Gemini AI Integration:
- Installed official `@google/genai` SDK and configured server-side `GEMINI_API_KEY`, `GEMINI_MODEL` (default `gemini-2.5-flash`), and `AI_REQUEST_TIMEOUT_MS` (default `15000`) in `server/config/env.ts` and `.env.example`.
- Added `server/ai/geminiProvider.ts` (patient Binary Search teacher system instruction, `AbortController` timeout, `503 AI_NOT_CONFIGURED`, `504 AI_TIMEOUT`, `502 AI_PROVIDER_ERROR`) and `server/routes/v1/tutor.ts` (`POST /api/v1/tutor/binary-search` with input/history/context validation and 20 req/min rate limiter) wired into `server/app.ts` and `server/routes/v1/health.ts`.
- Connected `BinarySearchTutorPage.tsx` to `POST /api/v1/tutor/binary-search` via `tutorApi.ts` and `LiveGeminiTutor.tsx` with a clear `Demo Mode` | `Live Gemini AI` toggle, loading/error states, duplicate-submit guard, and session conversation history.
- Added `server/tests/tutor.test.ts` (6 tests) and `tests/liveTutor.test.tsx` (2 tests), preserving all deterministic Demo Mode and Custom Playground tests.

Next milestone (pending approval): UI polish for Live Gemini AI tutor or Phase 2, Task 4.

## 6. Pending decisions

- Initial curriculum, subjects and launch geography.
- AI provider/model and hosting.
- Authentication/account model.
- Database hosting and migration approach.
- Supported upload formats, size limits and retention.
- Voice and image processing providers.
- Initial MVP boundary and deployment target.

## 7. Handoff rules

- Read all project documents before significant implementation.
- Preserve confirmed product decisions.
- Mark proposals as proposals.
- Update this file after important decisions and milestones.
- Update the relevant specification whenever implementation changes it.
- Record tests actually run and their results; never claim unrun tests passed.
