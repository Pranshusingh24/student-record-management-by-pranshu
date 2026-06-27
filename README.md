# Student Record Management System

A full-stack student record management application built with TanStack Start, Tailwind CSS v4, and Netlify Database (Postgres).

## Features

- **Dashboard overview** — live statistics on total, active, graduated, and inactive/suspended students
- **Student table** — sortable columns, search by name/email/ID/grade, filter by status
- **Add / Edit students** — modal form with validation for all fields
- **Delete students** — confirmation dialog before deletion
- **Persistent storage** — all data stored in Netlify's managed Postgres database via Drizzle ORM

## Tech Stack

- **Framework**: [TanStack Start](https://tanstack.com/start) (React SSR)
- **Routing**: TanStack Router (file-based)
- **Database**: Netlify Database (Postgres) with Drizzle ORM
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Validation**: Zod
- **Build**: Vite

## Running Locally

```bash
npm install
netlify dev
```

The app will be available at `http://localhost:8888` (or use port 8889 with `netlify dev --port 8889`).

## Environment

No manual environment variables are needed. The Netlify CLI handles the database connection automatically via `@netlify/database`.
