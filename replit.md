# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.
This project is an **Automated Shading Sheet Checker System** with an AI Chatbot, built as a full-stack web application.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **Routing**: Wouter
- **State/Data**: TanStack React Query
- **Charts**: Recharts
- **AI**: OpenAI via Replit AI Integrations (gpt-5-mini)

## Features

- **Login Page**: Email/password login with role-based routing (no self-signup; admin manages accounts)
- **Admin Account Management**: Create/edit/delete teacher and student accounts at `/admin/accounts` (admin-only sidebar item)
- **Teacher/Admin Dashboard**: Stats cards (students, exams, sheets scanned, avg score)
- **Scan Answer Sheet**: Simulated scanning with auto-detection of student ID and subject scores
- **Upload Answer Key**: Create exams with answer keys (A/B/C/D)
- **Student List**: Search, add, view students; creates both student and user records
- **Results**: View all scanned exam results
- **Student Portal**: Separate dashboard for students with sidebar navigation
- **Student Results**: View personal exam scores
- **Student Performance**: Charts of subject performance
- **AI Chatbot**: Powered by OpenAI - answers questions about scores and performance

## Default Accounts

- Admin: `admin@school.edu` / `admin123`
- Teacher: `teacher@school.edu` / `teacher123`
- (Students created via the Students page will auto-get login credentials)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── shading-checker/    # React + Vite frontend
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   ├── db/                 # Drizzle ORM schema + DB connection
│   └── integrations-openai-ai-server/ # OpenAI AI integration
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## API Routes

- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout
- `GET/POST /api/students` - List/create students
- `GET/DELETE /api/students/:id` - Get/delete student
- `GET/POST /api/exams` - List/create exams
- `GET/DELETE /api/exams/:id` - Get/delete exam
- `GET/POST /api/results` - List/submit results (filter by studentId or examId)
- `GET /api/results/:id` - Get single result
- `GET /api/dashboard/stats` - Dashboard statistics
- `POST /api/chat` - AI chatbot message

## Database Schema

- `users` - Auth accounts (admin, teacher, student roles)
- `students` - Student records (linked to user)
- `exams` - Exam definitions with answer keys
- `results` - Scanned exam results with subject scores

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API types from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes
