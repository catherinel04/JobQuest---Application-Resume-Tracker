# JobQuest

A fullstack job application tracker: track applications through your
pipeline, manage to-dos and interview rounds, keep a library of resumes,
and get AI-assisted resume feedback.

```
jobquest/
├── backend/     Express + SQLite REST API
└── frontend/    React (Vite) + Tailwind CSS
```

## Features

- **Dashboard** — total/active/interviewing/offer counts, an applications-
  over-time line chart, and an application pipeline funnel.
- **Applications** — add applications from the top of the page, edit status
  inline on each card (color-coded by stage), expand a card to see date
  applied, resume used, status history timeline, interview rounds (add/edit/
  delete), per-application to-dos, and notes. Search by company/title/
  location, filter by status or location, sort by date/status/company/salary.
- **To-Dos** — every to-do across all applications (plus standalone tasks),
  in a visual timeline sorted by soonest due date, fully editable.
- **Resumes** — a library of resumes with the skills each one highlights,
  plus an AI Resume Reviewer that scores a resume and gives feedback. It
  calls OpenAI if `OPENAI_API_KEY` is set on the backend, and otherwise
  falls back to a clearly-labeled mock review so the feature is demoable
  without a key.
- **Profile** — name, email, title, location, search status, and bio.

## Getting started

### 1. Backend

```bash
cd backend
cp .env.example .env     
npm install
npm run seed              
npm run dev                
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                
```

Open http://localhost:5173. The Vite dev server proxies `/api/*` requests to
the backend on port 4000 (see `frontend/vite.config.js`), so both need to be
running.

## Data

The backend uses SQLite via `better-sqlite3`, stored at
`backend/src/db/jobquest.sqlite3` (gitignored). Run `npm run seed` any time
to reset to demo data — it wipes and reseeds all tables.

## API overview

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/applications` | list applications (supports `search`, `status`, `location`, `sort`) |
| POST | `/api/applications` | create an application |
| PUT | `/api/applications/:id` | edit application fields |
| PATCH | `/api/applications/:id/status` | change status (logs to status history) |
| DELETE | `/api/applications/:id` | delete an application |
| POST/PUT/DELETE | `/api/applications/:id/rounds[/:roundId]` | interview rounds |
| POST | `/api/applications/:id/todos` | add a to-do tied to an application |
| GET/POST/PUT/DELETE | `/api/todos[/:id]` | global to-do list |
| GET/POST/PUT/DELETE | `/api/resumes[/:id]` | resume library |
| POST | `/api/resumes/:id/review` | AI resume review (OpenAI or mock) |
| GET/PUT | `/api/profile` | profile |
| GET | `/api/stats` | dashboard aggregates |

## Notes / next steps

- The AI Resume Reviewer is intentionally a first pass (per the product
  brief): it accepts pasted text or a `.txt` upload today. Swap in real PDF/
  DOCX parsing (e.g. `pdf-parse`, `mammoth`) and richer prompting whenever
  you're ready to build it out further.
- Auth isn't included — this is a single-user local tool. Add a login layer
  before deploying anywhere multi-user.
