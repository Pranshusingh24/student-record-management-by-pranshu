# AGENTS.md

This document provides an overview of the project structure for developers and AI agents working on this codebase.

## Project Overview

A **Student Record Management System** — a full-stack CRUD application for managing student data. Built with TanStack Start (React SSR) and deployed on Netlify with Postgres persistence via Netlify Database.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 |
| Database | Netlify Database (Postgres) + Drizzle ORM @beta |
| Validation | Zod |
| Icons | Lucide React |
| Language | TypeScript 5.9 |
| Deployment | Netlify |

## Directory Structure

```
├── db/
│   ├── schema.ts          # Drizzle ORM table definitions (source of truth)
│   └── index.ts           # Drizzle client (netlify-db adapter)
├── netlify/
│   └── database/
│       └── migrations/    # Auto-generated SQL migrations (npx drizzle-kit generate)
├── src/
│   ├── routes/
│   │   ├── __root.tsx     # HTML shell and head metadata
│   │   └── index.tsx      # Main page: stats cards, student table, add/edit/delete modals
│   └── server/
│       └── students.functions.ts  # All server-side CRUD functions (createServerFn)
├── drizzle.config.ts      # Drizzle Kit config (output → netlify/database/migrations)
├── vite.config.ts         # Vite + TanStack Start + Netlify plugin
└── package.json
```

## Data Model

`students` table — see `db/schema.ts`.

| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | auto-increment |
| student_id | varchar(20) | unique, user-defined |
| first_name | text | required |
| last_name | text | required |
| email | text | required, unique |
| phone | varchar(20) | optional |
| date_of_birth | varchar(10) | ISO date string |
| grade | varchar(20) | free-form or picked from list |
| address | text | optional |
| enrollment_date | varchar(10) | ISO date string |
| status | varchar(20) | active / inactive / graduated / suspended |
| created_at | timestamp | defaultNow() |
| updated_at | timestamp | defaultNow() |

## Key Concepts

### Server Functions

All database operations are in `src/server/students.functions.ts` using `createServerFn` from `@tanstack/react-start`.

- Use `.inputValidator(...)` — **not** `.validator(...)` (that API does not exist in TanStack Start)
- Import paths must include `.js` extension for ESM: `from "../../db/index.js"`

### Database Migrations

After any `db/schema.ts` change, regenerate:

```bash
npx drizzle-kit generate
```

**CRITICAL**: Use `drizzle-orm@beta` and `drizzle-kit@beta` — the stable releases don't include the Netlify DB adapter.

Never run DDL directly. The Netlify platform applies migrations automatically on deploy.

### Routing & Data Loading

- Single route (`/`) handles all UI via modals
- `loader:` function fetches students + stats in parallel from server functions
- Client-side search/sort/filter operate on in-memory state for responsiveness

## Non-obvious Decisions

- Sorting and filtering happen client-side after initial load. For large datasets, move these to server-side query parameters.
- Stats are computed in a separate server function (`getStudentStats`) to keep the query readable.
- Status badge colors are defined in a constant map (`STATUS_COLORS`) for easy extension.
