# Mindora AI — Product Requirements Document

**Status:** Initial product definition  
**Product:** Mindora AI  
**Document owner:** Mindora project team

## 1. Product vision

Mindora AI is an adaptive, multimodal learning companion for school and college/university students. It helps learners understand concepts, practise skills, identify knowledge gaps and make progress through personalised teaching.

Mindora is intended to become a connected learning platform—not merely a chatbot or a tutor for one subject.

## 2. Problem statement

Learners often encounter fragmented study resources, explanations that do not match their level, limited feedback on their reasoning, and difficulty deciding what to learn next. Mindora aims to bring teaching, practice, learning materials and progress into one coherent experience.

## 3. Target audience

- School students.
- College and university students.
- Learners exploring topics independently.

The exact age bands, supported curricula and institutional scope remain to be defined.

## 4. Product decisions

| Area | Confirmed decision |
|---|---|
| Experience | Hybrid: AI conversation and structured learning workspace |
| Audience | School and college/university students |
| Content organisation | Curriculum-based and flexible topic-based learning |
| Teaching material | Curated library and student-uploaded materials |
| Communication | Text, voice and image-based questions |
| Personalisation | Adaptive AI that adjusts to learning evidence |
| Themes | Dark, Light, Warm and System |
| Palette | Obsidian `#171A18`, Amber `#D8A66B`, Warm Ivory `#F1E9DA`, Sage `#A9B6AA` |
| AI visual identity | Liquid metallic / fluid sculptural orb |

## 5. Core value proposition

Mindora should help a student move from *“I don't understand this”* to *“I can explain and apply this myself”* through responsive teaching, guided practice and useful next steps.

## 6. Primary user journey

1. Learner creates or configures a student profile.
2. Learner selects a curriculum, subject or freely chosen topic.
3. Learner starts with either an AI conversation or a structured workspace.
4. Mindora gathers relevant context and teaches at an appropriate level.
5. Learner asks follow-up questions using text, voice or images.
6. Learner practises and receives feedback on both answers and reasoning.
7. Mindora records evidence of learning, where permitted.
8. Mindora adapts explanations, practice and recommendations.

## 7. Module specifications

### 7.1 Student Profile and Onboarding
**Purpose:** Establish the learner context used to adapt the experience.  
**Responsibilities:** Education stage, curriculum or course, subjects, goals, preferred language and accessibility preferences.  
**Inputs:** Learner-provided profile information and optional diagnostic responses.  
**Outputs:** A structured learner context.  
**Dependencies:** Authentication and privacy controls.  
**Acceptance criteria:** Learners can review and change their profile; optional information is not treated as verified fact; accounts require email verification and support one student profile per account (`UNIQUE (user_id)` in `0001_accounts_and_profiles.sql`). Guest mode allows local exploration without creating a student account or profile, and any future demo mode must be clearly marked as sample data and kept separate from guest and real learner activity.

### 7.2 AI Personal Tutor
**Purpose:** Teach through contextual, interactive dialogue.  
**Responsibilities:** Explain, simplify, ask Socratic questions, detect likely misconceptions, provide progressive hints and assess understanding across teaching modes (`Explain a concept`, `Solve a problem`, `Step-by-step guidance`, `Quiz me`, `Summarise a topic`).  
**Inputs:** Learner message, current topic, profile/learning-level context and permitted learning sources.  
**Outputs:** Structured teaching response and suggested interaction.  
**Dependencies:** AI orchestration, context retrieval, safety and source grounding.  
**Acceptance criteria:** Responses adapt to context, distinguish uncertainty and avoid presenting unsupported claims as facts. *(Note: Phase 1, Task 7 implements the frontend workspace, teaching modes, context bar, local conversation storage, and disabled multimodal placeholders; server-side AI provider integration, live responses, voice, and image processing remain unimplemented.)*

### 7.3 Subject and Curriculum Engine
**Purpose:** Organise both formal curricula and flexible topic exploration.  
**Responsibilities:** Represent subjects, courses, topics, concepts, prerequisites and learning objectives.  
**Inputs:** Curated catalogue and approved curriculum metadata.  
**Outputs:** Navigable learning structure and topic context.  
**Dependencies:** Content management and search.  
**Acceptance criteria:** A learner can follow a curriculum or explore a topic without being forced into a fixed course.

### 7.4 Interactive Learning Engine
**Purpose:** Make abstract ideas easier to understand through visual and interactive explanations.  
**Responsibilities:** Render supported diagrams, simulations, timelines and step-by-step visualisations.  
**Inputs:** Validated visual specification and topic context.  
**Outputs:** Accessible interactive learning component.  
**Dependencies:** Tutor orchestration and component library.  
**Acceptance criteria:** Visuals are relevant, keyboard-accessible where possible and clearly labelled.

### 7.5 Practice and Assessment Engine
**Purpose:** Help learners apply concepts and demonstrate understanding.  
**Responsibilities:** Present exercises, evaluate responses, give feedback and adapt difficulty; distinguish practice sessions (immediate feedback and hints) from assessment mode (end-of-attempt scoring and review) while recording submitted answer evidence.  
**Inputs:** Topic objectives, learner response and assessment criteria.  
**Outputs:** Feedback, actual attempt scores, and evidence of demonstrated understanding.  
**Dependencies:** Subject engine and AI assessment capability (local multiple-choice starter catalogue in Phase 1).  
**Acceptance criteria:** Feedback explains errors; activity completion is not automatically treated as mastery; only submitted answers create evidence.

### 7.6 Personalised Learning Path Engine (Readiness Pathways)
**Purpose:** Guide learners toward specific academic or career goals through structured, milestone-based journeys and evidence-based readiness.  
**Responsibilities:** Present pathways with prerequisites, ordered milestones, topics, practice activities, and readiness criteria; track local/account readiness states (`Not started`, `In progress`, `Demonstrated`, `Needs revision`) strictly from recorded assessment evidence.  
**Inputs:** Profile, topic graph and learning evidence.  
**Outputs:** Structured pathways, suggested topics, practice or revision actions.  
**Dependencies:** Subject engine and progress insights.  
**Acceptance criteria:** Recommendations explain their rationale and preserve learner agency; opening a pathway or topic never implies mastery without recorded evidence.

### 7.7 Study Workspace (My Learning Space)
**Purpose:** Provide a persistent place for learning activity.  
**Responsibilities:** Notes, bookmarks, saved explanations, study collections, simple revision lists, and real learning history.  
**Inputs:** Learner-created or learner-saved content.  
**Outputs:** Organised study artefacts.  
**Dependencies:** Identity, storage and privacy controls (local-device storage in the Phase 1 prototype).  
**Acceptance criteria:** Learners can find, edit and delete their saved material; history records only real user actions without fabricated activity.

### 7.8 Progress and Learning Insights
**Purpose:** Show meaningful progress without overstating mastery.  
**Responsibilities:** Summarise topics studied, practice evidence, strengths, gaps and revision needs.  
**Inputs:** Assessment evidence and learning activity.  
**Outputs:** Progress views and evidence-based insights.  
**Dependencies:** Practice engine and learner context.  
**Acceptance criteria:** Distinguish time spent and activity from demonstrated understanding.

### 7.9 Document and Learning Material Intelligence
**Purpose:** Let learners study from curated resources and their own materials.  
**Responsibilities:** Ingest supported files, extract content, retrieve relevant passages and answer with source-aware references; surface verified free external learning providers (official textbooks, open courseware, and video courses) with clear attribution and licensing metadata.  
**Inputs:** Curated library items, verified external provider links, and learner-uploaded files.  
**Outputs:** Explanations, summaries, external provider discovery, and answers grounded in available sources.  
**Dependencies:** Secure file processing, retrieval and AI orchestration.  
**Acceptance criteria:** Clearly indicate when an answer is based on an uploaded source; do not invent citations; never mirror, scrape, or host copyrighted third-party content.

### 7.10 AI Platform Foundation & Learning Engine
**Purpose:** Provide shared infrastructure for safe, reliable AI features and coordinate `LearningContext`, evidence, and recommendations across Mindora's modules.  
**Responsibilities:** Provider-independent AI gateway, prompt/teaching-strategy management, structured `LearningContext` assembly, tool permissions, response schema validation, usage/token quotas, privacy-safe observability, and one-way evidence-to-readiness coordination.  
**Inputs:** Authenticated application requests, validated `LearningContext`, and permitted curriculum/material references.  
**Outputs:** Validated AI results, source citations, and operational metadata.  
**Dependencies:** Backend API, security/rate-limiting middleware, and data services.  
**Acceptance criteria:** Provider credentials remain server-side; application permissions and limits are enforced outside model-generated text; local-first Phase 1 data can migrate cleanly to account-based persistence without losing evidence integrity. *(Note: Phase 2 Task 2 implemented the Node.js + TypeScript backend API foundation and `/api/v1/health`; database, authentication, and AI provider integrations remain unconfigured boundaries.)*

## 8. Functional requirements

- Support curriculum-based and flexible topic discovery.
- Support a hybrid conversation and workspace experience.
- Support text, voice and image input over time.
- Use curated and learner-uploaded material with source-aware responses.
- Adapt teaching and practice based on learning evidence.
- Provide practice, feedback and useful next steps.
- Let learners manage saved notes and learning artefacts.
- Present progress with clear evidence boundaries.

## 9. Non-functional requirements

- Security and privacy by design.
- Accessible, responsive interface.
- Maintainable modular architecture.
- Reliable error handling and observability.
- Responsible AI behaviour and transparent uncertainty.
- Efficient performance on typical student devices.

## 10. MVP and future scope

**Proposed MVP:** Project foundation, learner context, core text tutor, basic subject/topic catalogue, conversation workspace and a small practice loop.

**Later scope:** Voice, image understanding, document ingestion, interactive simulations, adaptive pathways, richer analytics and expanded subject coverage.

Exact MVP boundaries and launch criteria are pending prioritisation.

## 11. Open decisions

- Supported curricula, regions and languages.
- Initial AI provider/model and hosting.
- Authentication and account model.
- Supported upload formats, limits and retention.
- Moderation and age-appropriate safeguards.
- Initial subject catalogue and content governance.
- Pricing, quotas and deployment environment.
