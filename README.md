# Mindora AI

> **Learn concepts. Understand the logic. Build confidence.**

An adaptive, interactive learning companion for school and university students—combining step-by-step visual reasoning with guided tutoring.

**Repository:** [https://github.com/Krishhuu/mindora-ai](https://github.com/Krishhuu/mindora-ai)

![React](https://img.shields.io/badge/React-19-171A18?style=flat-square&logo=react&logoColor=D8A66B)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-171A18?style=flat-square&logo=typescript&logoColor=D8A66B)
![Vite](https://img.shields.io/badge/Vite-8-171A18?style=flat-square&logo=vite&logoColor=D8A66B)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-171A18?style=flat-square&logo=tailwindcss&logoColor=D8A66B)
![Vitest](https://img.shields.io/badge/Vitest-5-171A18?style=flat-square&logo=vitest&logoColor=D8A66B)

---

## About Mindora AI

Mindora AI is designed to help learners move from _"I don't understand this"_ to _"I can explain and apply this myself"_ through interactive visualisations, Socratic guidance, and structured practice.

- **Long-term vision:** A connected learning ecosystem with live AI tutoring, adaptive Readiness Pathways, curriculum and topic discovery, curated learning resources, and evidence-based progress tracking.
- **Current MVP:** A focused, interactive **Binary Search Interactive Tutor** built in React and TypeScript, running alongside the Phase 1 workspace shell, subject discovery, resource hub, local learning space, and Phase 2 backend/PostgreSQL foundation.

---

## Current MVP — Binary Search Interactive Tutor

Available locally at `/workspace/binary-search`, the focused MVP pairs a live array visualiser with a deterministic, step-synchronised demo tutor.

### Key Capabilities

- **Interactive array visualisation:** Individual cells with zero-based indices (`[0]`–`[8]`), code-style `low`, `mid`, and `high` pointer badges (auto-compacting to `L`, `M`, `H` when pointers share a cell), highlighted middle element, and dimmed eliminated ranges.
- **Step-by-step trace & controls:** Navigate freely with **Previous Step**, **Next Step**, and **Reset**, with an explanation of `Math.floor((low + high) / 2)` and each range reduction.
- **Guided deterministic demo tutor:** Synchronised 1:1 with the visualiser. Asks the student whether to search the left or right half, gives step-specific hints and misconception feedback without immediately revealing the answer, and enforces demo limits (**3 student turns**, **2 hints**, **1 clarification**).
- **Complete worked solution:** Displays the full 3-step summary once the target is found or demo turns are exhausted.

### Curated Walkthrough Example

Find `31` in the sorted array `[3, 8, 12, 17, 23, 31, 38, 42, 56]` using zero-based indexing:

| Step  | `low` | `high` | `mid` | `array[mid]` | Transition                                  |
| ----- | ----- | ------ | ----- | ------------ | ------------------------------------------- |
| **1** | `0`   | `8`    | `4`   | `23`         | `23 < 31` → search right half (`low = 5`)   |
| **2** | `5`   | `8`    | `6`   | `38`         | `38 > 31` → search left half (`high = 5`)   |
| **3** | `5`   | `5`    | `5`   | `31`         | `31 === 31` → **Target found at index `5`** |

**Result:** Final index `5` (`3` middle elements inspected).

---

## Screenshots

> **Screenshots pending repository assets:** No screenshot image files are committed to the repository yet. Visual captures of the Binary Search array visualiser and guided tutor will be added here in a future update.

---

## Technology Stack

Verified from [`package.json`](./package.json):

| Layer                  | Technology                                                                                                  |
| ---------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Frontend**           | React 19, TypeScript (strict mode), Vite 8, React Router DOM                                                |
| **Styling & Icons**    | Tailwind CSS v4 (`@tailwindcss/vite`), CSS design tokens (`Dark`, `Light`, `Warm`, `System`), Lucide React  |
| **Testing & Quality**  | Vitest, React Testing Library, jsdom, ESLint, Prettier                                                      |
| **Backend Foundation** | Node.js, TypeScript (`tsx`, `tsconfig.server.json`), `node:http`, `pg` (PostgreSQL client & SQL migrations) |

---

## Getting Started

### Prerequisites

- **Node.js** (v20+ recommended) and **npm**

### Local Setup

1. **Clone the repository:**

   ```bash
   git clone https://github.com/Krishhuu/mindora-ai.git
   cd mindora-ai
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Environment variables (optional for the frontend MVP):**

   The Binary Search Interactive Tutor and local workspace run without any external API keys or database setup. If you want to configure local environment variables for future backend work, copy the placeholder template (never commit `.env` or real credentials):

   ```bash
   cp .env.example .env
   ```

4. **Start the frontend development server:**

   ```bash
   npm run dev
   ```

5. **Open the application:**

   - Binary Search Interactive Tutor: [http://localhost:5173/workspace/binary-search](http://localhost:5173/workspace/binary-search)
   - Student Workspace: [http://localhost:5173/workspace](http://localhost:5173/workspace)

### Available Scripts

| Script                 | Description                                                                                    |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| `npm run dev`          | Start Vite frontend dev server (`http://localhost:5173`)                                       |
| `npm run dev:server`   | Start Node.js backend API (`http://localhost:3001`, health at `/api/v1/health`)                |
| `npm run typecheck`    | Run TypeScript checks for both frontend (`tsconfig.json`) and backend (`tsconfig.server.json`) |
| `npm run lint`         | Run ESLint across the repository                                                               |
| `npm test`             | Run all Vitest frontend and backend test suites                                                |
| `npm run test:server`  | Run backend Vitest tests only                                                                  |
| `npm run build`        | Type-check and build the frontend production bundle                                            |
| `npm run build:server` | Type-check the backend server                                                                  |
| `npm run format`       | Format files with Prettier                                                                     |
| `npm run format:check` | Verify Prettier formatting                                                                     |

---

## Project Structure

```text
mindora-ai/
├── Mindora_Project_Docs/        # Source-of-truth product, architecture, and security docs
├── public/                      # Static public assets (favicon.svg)
├── server/                      # Node.js + TypeScript API foundation & PostgreSQL migrations
│   ├── auth/                    # Auth boundary abstraction (not yet connected)
│   ├── config/                  # Environment validation
│   ├── db/                      # pg client boundary & ordered SQL migrations (0001–0005)
│   ├── lib/                     # Errors, HTTP envelopes, privacy-safe logger, validators
│   ├── middleware/              # Security headers & explicit CORS allowlist
│   ├── routes/v1/               # Versioned API routes (/api/v1/health)
│   └── tests/                   # Backend & database unit tests
├── src/
│   ├── app/                     # App entry, router, ThemeProvider, layouts
│   ├── components/              # Shared UI primitives, ThemeSwitcher, WorkspaceNav
│   ├── features/
│   │   ├── binary-search/       # Focused MVP: Binary Search Interactive Tutor
│   │   ├── dashboard/           # Student Workspace overview
│   │   ├── landing/             # Public landing placeholder
│   │   ├── pathways/            # Readiness Pathways foundation
│   │   ├── practice/            # Practice & Assessments foundation
│   │   ├── resources/           # Free Learning Resources & Video Courses hub
│   │   ├── space/               # My Learning Space (notes, collections, revision, history)
│   │   ├── subjects/            # Subject & Topic Discovery
│   │   └── tutor/               # AI Tutor workspace foundation (no live AI connected)
│   ├── hooks/                   # Shared React hooks (useTheme)
│   ├── lib/                     # Theme utilities
│   ├── styles/                  # Brand palette tokens & Tailwind CSS entry
│   └── types/                   # Shared TypeScript types
├── tests/                       # Frontend Vitest + React Testing Library suites
├── .env.example                 # Safe placeholder environment variables
├── docker-compose.yml           # Optional local PostgreSQL container
├── package.json
├── tsconfig.json
└── tsconfig.server.json
```

---

## Current Limitations

- **Deterministic local tutor:** The Binary Search tutor uses rule-based local guidance rather than a live LLM/AI provider.
- **Curated problem only:** The current Binary Search MVP focuses on finding `31` in `[3, 8, 12, 17, 23, 31, 38, 42, 56]` rather than a custom-input playground.
- **No live backend/database/auth:** Authentication, PostgreSQL migrations, and live AI Gateway calls are not connected in the current MVP; Phase 1 workspace modules use isolated local-device storage, and the Binary Search demo state stays strictly in memory.

---

## Roadmap

Current development priorities:

1. **Binary Search MVP improvements** — refine feedback, accessibility, and step explanations.
2. **Custom Binary Search Playground** — allow learners to enter custom sorted arrays and targets.
3. **Visual identity and landing page improvements** — polish the public landing experience and orb identity.
4. **More interactive learning topics** — expand beyond Binary Search into additional visual algorithm and STEM topics.
5. **Real AI integration later** — connect the server-side, provider-independent AI Gateway.
6. **Personalisation and multimodal capabilities later** — adaptive pathways, voice input, and image-based questions.

---

## Project Documentation & Contributing

All product, architecture, design, and security specifications live in [`Mindora_Project_Docs/`](./Mindora_Project_Docs/):

- [`PRD.md`](./Mindora_Project_Docs/PRD.md) — Product requirements and module specifications
- [`Architecture.md`](./Mindora_Project_Docs/Architecture.md) — System architecture, module contracts, and Mermaid diagrams
- [`Design.md`](./Mindora_Project_Docs/Design.md) — Brand palette (`#171A18`, `#D8A66B`, `#F1E9DA`, `#A9B6AA`), themes, and accessibility
- [`Phases.md`](./Mindora_Project_Docs/Phases.md) — Phased development roadmap
- [`Rules.md`](./Mindora_Project_Docs/Rules.md) — Product, tutoring, and engineering rules
- [`SECURITY.md`](./Mindora_Project_Docs/SECURITY.md) — Security and privacy baseline
- [`Memory.md`](./Mindora_Project_Docs/Memory.md) — Current implementation status and handoff record

### Contributing

1. Read the files in [`Mindora_Project_Docs/`](./Mindora_Project_Docs/) before making significant changes.
2. Keep changes focused and run verification checks (`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run format:check`) before opening a pull request.
3. Never commit `.env` files, real credentials, or fabricated test results.
