# Mindora AI

Mindora AI is an adaptive, multimodal AI-powered learning platform for school and college/university students.

> **Current status:** Phase 0 — Initial project foundation. This repository contains the frontend scaffold, design tokens, theme infrastructure, linting/formatting, and test setup. AI tutoring, authentication, and database integrations are intentionally deferred to upcoming phases.

## Project Documentation

All product, architecture, design, security, and roadmap decisions live in [`Mindora_Project_Docs/`](./Mindora_Project_Docs/):

- `PRD.md` — Product requirements and module specifications
- `Architecture.md` — Technical architecture and module boundaries
- `Rules.md` — Product and engineering rules
- `Phases.md` — Phased development roadmap
- `Design.md` — Brand palette, themes, and accessibility direction
- `Memory.md` — Current project state and handoff record
- `SECURITY.md` — Security and privacy baseline

## Tech Stack (Phase 0)

- **Frontend:** React, TypeScript (strict mode), Vite
- **Styling:** Tailwind CSS v4 + CSS custom property design tokens
- **Icons:** Lucide React
- **Quality:** ESLint, Prettier
- **Testing:** Vitest + React Testing Library + jsdom

## Getting Started

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Environment setup:**

   Copy `.env.example` to `.env` if you need local client configuration:

   ```bash
   cp .env.example .env
   ```

   Never commit `.env` files or place server-side secrets in `VITE_*` variables.

3. **Run the development servers:**

   Frontend (default port `5173`):

   ```bash
   npm run dev
   ```

   Backend API (default port `3001`, health endpoint at `GET http://localhost:3001/api/v1/health`):

   ```bash
   npm run dev:server
   ```

## Available Scripts

| Script                 | Description                                                      |
| ---------------------- | ---------------------------------------------------------------- |
| `npm run dev`          | Start Vite frontend development server (`http://localhost:5173`) |
| `npm run dev:server`   | Start Node.js + TypeScript backend API (`http://localhost:3001`) |
| `npm run build`        | Type-check and build frontend production bundle                  |
| `npm run build:server` | Type-check backend server (`tsconfig.server.json`)               |
| `npm run preview`      | Preview production build locally                                 |
| `npm run typecheck`    | Run TypeScript compiler checks for frontend and backend          |
| `npm run lint`         | Run ESLint across the repository                                 |
| `npm run format`       | Format files with Prettier                                       |
| `npm run format:check` | Check formatting with Prettier                                   |
| `npm test`             | Run all Vitest frontend and backend tests                        |
| `npm run test:server`  | Run backend Vitest tests only                                    |

## Project Structure

```text
Mindora Ai/
├── Mindora_Project_Docs/   # Project source-of-truth documentation
├── public/                 # Static public assets
├── src/
│   ├── app/                # App root and providers (ThemeProvider)
│   ├── components/         # Reusable UI primitives and AppShell
│   ├── hooks/              # Custom React hooks (useTheme)
│   ├── lib/                # Pure utilities (theme resolution & storage)
│   ├── styles/             # Design tokens and Tailwind CSS entry
│   ├── types/              # Shared TypeScript types
│   └── main.tsx            # Application entry point
├── tests/                  # Vitest setup and test suites
├── .env.example            # Safe environment variable template
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```
