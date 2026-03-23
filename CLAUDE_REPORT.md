# TaskFlow - Task Management App Report

## Project Summary

TaskFlow is a full-stack task management web application with a Kanban-style board interface. It features user authentication, task CRUD operations with filtering and search, and a polished modern UI.

**Repository:** https://github.com/Dhruv-Bitontree/task-app

## Architecture

```
task-app/
├── backend/          # Node.js + Express API server
│   └── src/
│       ├── index.js          # Entry point
│       ├── app.js            # Express app factory
│       ├── db.js             # SQLite database setup
│       ├── logger.js         # Pino structured logging
│       ├── middleware/auth.js # JWT authentication
│       ├── routes/auth.js    # Registration & login endpoints
│       ├── routes/tasks.js   # Task CRUD endpoints
│       └── app.test.js       # 14 API integration tests
├── frontend/         # Next.js 16 + Tailwind CSS + shadcn UI
│   └── src/
│       ├── app/              # Next.js App Router pages
│       ├── components/       # React components (auth, board, dialog)
│       ├── lib/              # API client & auth context
│       └── __tests__/        # 8 frontend unit tests
└── package.json      # Root monorepo scripts
```

## Tech Stack

| Layer      | Technology                                        |
| ---------- | ------------------------------------------------- |
| Frontend   | Next.js 16, React 19, Tailwind CSS 4, shadcn UI 4 |
| Backend    | Node.js, Express 4, better-sqlite3                |
| Auth       | JWT (jsonwebtoken), bcryptjs                      |
| Validation | Zod                                               |
| Logging    | Pino (structured JSON logs, pino-pretty for dev)  |
| Testing    | Node test runner + Supertest (backend), Vitest + Testing Library (frontend) |
| Database   | SQLite (WAL mode, foreign keys enforced)           |

## Features

- **User Authentication:** Register and login with email/password, JWT tokens stored in localStorage
- **Kanban Board:** Three-column layout (To Do, In Progress, Done) with task cards
- **Task Management:** Create, edit, delete tasks with title, description, priority, due date, status
- **Filtering & Search:** Filter by status, search across title/description
- **Responsive Design:** Mobile-friendly layout with Tailwind CSS
- **Structured Logging:** Request/response logging with Pino (method, URL, status, duration)
- **Input Validation:** Zod schemas on all API endpoints
- **CORS Configured:** Backend accepts requests from the frontend origin

## API Endpoints

| Method | Path              | Auth | Description          |
| ------ | ----------------- | ---- | -------------------- |
| GET    | /api/health       | No   | Health check         |
| POST   | /api/auth/register| No   | Register new user    |
| POST   | /api/auth/login   | No   | Login                |
| GET    | /api/tasks        | Yes  | List tasks (filterable) |
| GET    | /api/tasks/:id    | Yes  | Get single task      |
| POST   | /api/tasks        | Yes  | Create task          |
| PUT    | /api/tasks/:id    | Yes  | Update task          |
| DELETE | /api/tasks/:id    | Yes  | Delete task          |

## Test Results

- **Backend:** 14 tests passing (health check, auth registration, login, task CRUD, filtering, search, error handling)
- **Frontend:** 8 tests passing (auth form rendering/switching, API client requests, error handling)

## Live Demo Instructions

### Prerequisites

- Node.js 20+ installed
- npm 10+ installed

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/Dhruv-Bitontree/task-app.git
cd task-app

# 2. Install all dependencies
npm run install:all

# 3. Start both backend and frontend in development mode
npm run dev
```

This starts:
- **Backend** at http://localhost:3001
- **Frontend** at http://localhost:3000

### Usage

1. Open http://localhost:3000 in your browser
2. Click "Sign up" to create an account
3. Fill in your name, email, and password (min 6 characters)
4. You'll be taken to the Kanban board
5. Click "+ New Task" to create tasks
6. Use the "..." menu on each task card to edit, move between columns, or delete
7. Use the search bar and filter buttons to find tasks

### Run Tests

```bash
# Run all tests
npm test

# Backend tests only
npm run test:backend

# Frontend tests only
npm run test:frontend
```

### Production Build

```bash
# Build the frontend
cd frontend && npm run build

# Start production servers
cd ../backend && npm start    # Backend on port 3001
cd ../frontend && npm start   # Frontend on port 3000
```

### Environment Variables

| Variable           | Default                     | Description            |
| ------------------ | --------------------------- | ---------------------- |
| PORT               | 3001                        | Backend server port    |
| JWT_SECRET         | dev-secret-change-in-production | JWT signing secret |
| FRONTEND_URL       | http://localhost:3000        | CORS allowed origin    |
| LOG_LEVEL          | info                        | Pino log level         |
| NEXT_PUBLIC_API_URL| http://localhost:3001/api    | Backend API URL        |

---

*Built with Claude Opus 4.6 - March 23, 2026*
