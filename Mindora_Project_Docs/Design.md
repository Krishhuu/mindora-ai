# Mindora AI — Design System and Experience Direction

**Status:** Initial visual direction; detailed component specifications remain to be developed.

## 1. Brand direction

Mindora should feel thoughtful, calm, intelligent and premium. Avoid a generic, purple-heavy AI aesthetic. The interface should support long study sessions without visual fatigue.

## 2. Core palette

| Token | Colour | Hex | Intended use |
|---|---|---|---|
| Obsidian | Deep near-black green | `#171A18` | Dark surfaces and primary ink |
| Amber | Warm muted amber | `#D8A66B` | Accent, focus and highlights |
| Warm Ivory | Soft warm neutral | `#F1E9DA` | Light surfaces |
| Sage | Muted green-grey | `#A9B6AA` | Supporting accent and calm states |

Define semantic tokens for background, surface, text, muted text, border, accent, success, warning and error. Check contrast in every theme; do not assume palette colours automatically meet accessibility requirements.

## 3. Themes

Support:
- **Dark:** Obsidian-led surfaces with accessible text and restrained Amber accents.
- **Light:** Warm Ivory-led surfaces with dark readable text.
- **Warm:** A softer, warm-neutral variation for extended study.
- **System:** Follow the operating-system preference.

Theme selection should persist according to the eventual account/local preference design. Avoid flashing the wrong theme during initial render.

## 4. Typography

- Use a highly readable interface typeface.
- Establish a consistent scale for display, page, section, body, label and caption text.
- Keep long-form explanations comfortable to read.
- Use clear hierarchy rather than excessive font weights or decoration.

Exact font families and sizes are pending selection.

## 5. Layout and components

Design for:
- Responsive desktop, tablet and mobile.
- Clear navigation between tutor, subjects, practice, workspace and progress.
- A hybrid experience where conversation and structured learning content can coexist.
- Readable message widths and clear distinction between learner and tutor messages.
- Consistent buttons, inputs, cards, dialogs, menus, tabs, feedback and empty states.

Spacing, radii, breakpoints and component variants should be defined as reusable tokens during implementation.

Implemented workspace overview composition (`/workspace`):
- Editorial welcome section with primary action to `/workspace/tutor` (no fabricated learner identity).
- Prominent AI Tutor entry card featuring `OrbMark`, conversational framing, and planned modality indicators (text, voice, image).
- Honest empty states for Continue Learning and Learning Overview (no fabricated streaks, hours, or mastery percentages).
- Subject discovery entry card and 4-item Quick Actions grid linking to `/workspace/tutor`, `/workspace/subjects`, `/workspace/practice`, and `/workspace/library`.

Implemented subject & topic discovery UI (`/workspace/subjects`, `/workspace/subjects/:subjectId`):
- Curriculum-based learning entry card showing the planned hierarchy (`Education level → Curriculum → Class / Course → Subject → Topic`) with an honest `"Not yet configured"` status.
- Client-side search across subject names, descriptions, and topic names, paired with category filter pills (`All`, `STEM`, `Humanities`, `Social Sciences`) and a resettable no-results state.
- Clean subject cards (icon, category badge, description, starter topic count) without fabricated mastery or progress indicators.
- Subject detail page with interactive topic selection and a direct `"Learn with AI Tutor"` link passing `?subject=...&topic=...` context.

Implemented Resource Hub UI (`/workspace/library`, `/workspace/video-courses`, `/workspace/saved`):
- Grouped sidebar navigation (`LEARNING`, `MY LEARNING SPACE`, `RESOURCE HUB`, `SETTINGS`).
- Resource cards clearly distinguish `AccessType` (`Free access`, `Free audit`, `Open access`), `ResourceType`, education levels, subjects, download availability, licence metadata, and external link destination (`Leaves Mindora` + hostname).
- Free Video Courses page organised by study category (`School subjects`, `Engineering and technology`, `Programming and computer science`, `Mathematics and science`, `General learning`).

Implemented Readiness Pathways UI (`/workspace/pathways`, `/workspace/pathways/:pathwayId`):
- Pathway cards showing category, difficulty, estimated duration (explicitly labelled as an estimate), milestone count, and evidence-based readiness badge (`Not started`, `In progress`, `Demonstrated`, `Needs revision`).
- Detail page featuring goal, target audience, prerequisites, ordered milestone timeline with topics and suggested practice activities, readiness criteria, and an honest local-device evidence summary.

Implemented My Learning Space UI (`/workspace/space/*`):
- Sub-navigation bar (`LearningSpaceLayout`) linking Overview, My Notes, Saved Explanations, Study Collections, Revision Space, and Learning History without crowding the main sidebar.
- Inline confirmation for destructive deletes (notes and collections), clear status feedback, and honest empty states across all sections.

Implemented AI Tutor Workspace UI (`/workspace/tutor`):
- Two-column responsive layout with `ConversationSidebar` (create, rename, switch, delete with confirmation) and main study area (`TutorContextBar`, `TeachingModeSelector`, `TutorWelcome` with `OrbMark` and starter prompts, `MessageComposer`, and disabled `MultimodalControls` for Image/Voice/Audio).
- Honest unavailable-AI notice displayed in-thread after sending a message locally.

Implemented Practice & Assessments UI (`/workspace/practice`):
- Filterable starter question discovery (search, subject, topic, difficulty) with separate cards for Practice Session (immediate feedback + optional hint) and Assessment Mode (end-of-attempt scoring + review).
- Shared `AttemptReviewList` displaying submitted answers, correct answers, explanations, and Learning Space actions (`Save explanation as note`, `Add to revision list`).

Architectural UX implications (Phase 2 blueprint):
- **Honest AI states:** Maintain clear loading, timeout/unavailable (`503`), and retry states in the AI Tutor without simulated typing or fabricated fallback replies.
- **Local-to-account migration consent:** When authentication is introduced, surface an explicit prompt letting learners choose whether to import existing `localStorage` notes, pathways, and evidence into their account.
- **Explainable recommendations:** Any adaptive recommendation must display a concise rationale and remain dismissible/overridable by the learner.

Implemented Focused MVP UI (`/workspace/binary-search` & `/workspace/binary-search/playground`):
- Interactive array visualiser (`ArrayVisualiser.tsx`) with zero-based index labels, `low`/`mid`/`high` pointer pills (auto-compacting to `L`/`M`/`H` when multiple pointers share a cell), eliminated-range dimming, `Math.floor` mid explanation, target-found & target-not-found finished states, optional `O(log n)` time / `O(1)` auxiliary space complexity summary, and `Previous Step` / `Next Step` / `Reset` / optional `New Search` controls.
- Side-by-side `GuidedDemoTutor.tsx` synchronised 1:1 with the active step, explicitly labelled `"Deterministic local demo guidance (not a live AI model)"` with `3` turns, `2` hints, `1` clarification limits, and stale-step answer prevention.
- `CustomPlaygroundPage.tsx` with `BinarySearchModeTabs.tsx` navigation, quick presets (`Example (31 in [3..56])` and `Negatives & Duplicates`), strict ascending-integer validation (`validateCustomSearchInput`), duplicate-value notice, and a deterministic `Step-by-step Trace` log.
- `CreatorLearningHubSection.tsx` inside `/workspace/video-courses` featuring `Explore by Creator` cards (Apna College, CodeWithHarry, Magnet Brains, Mohit Tyagi / Competishun), search and creator/subject/education-level filters, grouped `Programming Playlists`, `Mathematics`, `Physics`, and `Chemistry` sections, `Watch Playlist` external YouTube links, and `localStorage`-backed bookmarking via `SavedResourcesPage.tsx`.

## 6. AI orb identity

The hero/assistant visual may use a liquid metallic, fluid sculptural orb. It should communicate presence and intelligence without distracting from learning. Provide a static or reduced-motion alternative and avoid making the orb the only way to access assistant functions.

## 7. Motion and interaction

- Use motion to clarify state changes and guide attention.
- Prefer short, purposeful transitions.
- Respect reduced-motion preferences.
- Avoid scroll effects that impair reading or navigation.
- Provide visible keyboard focus and usable hover, active, disabled and loading states.

## 8. Accessibility

- Target WCAG 2.2 AA as the design goal.
- Ensure keyboard access and visible focus.
- Use semantic structure and labels.
- Do not rely on colour alone to communicate status.
- Provide captions/transcripts for audio experiences where feasible.
- Provide text alternatives for meaningful visual content.
- Test contrast in all themes.

## 9. Pending design decisions

- Typeface and font licensing.
- Exact responsive breakpoints and spacing scale.
- Navigation structure and information architecture.
- Component library strategy.
- Detailed landing-page sections and workspace layouts.
- Orb rendering technology and performance budget.
