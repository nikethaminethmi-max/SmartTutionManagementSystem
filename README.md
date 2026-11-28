 ClassCore — Smart Tuition Management System

ClassCore is a full-stack tuition institute management system for administering classes, teachers, students, attendance, academic marks, fees, study materials, schedules, and academic-risk monitoring.

The project includes a React frontend and a FastAPI backend backed by SQLite.

## Technology Stack

### Frontend

- React 18
- Vite 6
- React Router 6
- Tailwind CSS
- Recharts
- Lucide React

### Backend

- Python 3.10 or newer
- FastAPI
- SQLAlchemy
- SQLite
- PyJWT
- bcrypt

## System Roles

| Role | Main capabilities |
| --- | --- |
| Administrator | Manage teachers, students, parents, academic structure, schedules, alerts, and risk rules |
| Teacher | Manage class attendance, marks, quizzes, and study materials for assigned classes |
| Student | View class resources and quizzes, submit marks, and view personal academic data |
| Parent | View only linked students, their schedules, materials, marks, and risk information |

## Main Features

- JWT-based login and role-based API authorization
- Role-specific dashboards and navigation
- Class batch creation and teacher assignment
- Class schedule management
- Bulk attendance submission
- Study-material links
- Student term-mark submission and viewing
- Fee payment records in Sri Lankan Rupees (LKR)
- Parent/child monitoring
- SAFE Box academic-risk calculation
- Quiz question bank and server-side scoring
- Persistent frontend-service API under `/api`
- Responsive React interface

## Risk Monitoring

The legacy student SAFE Box endpoint calculates status from attendance and
term marks, using the thresholds implemented in `backend/safebox.py`. The
frontend-compatible API also provides administrator-managed risk rules at
`/api/risk-rules`; these are stored in the database and applied when
compatibility attendance or marks are updated. The two paths are retained for
backward compatibility and may use different thresholds.

## Project Structure

```
SmartTutionManagementSystem/
├── backend/
│   ├── main.py              # FastAPI application and public routes
│   ├── auth.py              # Password hashing and JWT generation
│   ├── dependencies.py      # Authentication and role dependencies
│   ├── database.py          # SQLAlchemy and SQLite configuration
│   ├── models.py            # Database models
│   ├── compat_models.py     # Persistent records for frontend-only domains
│   ├── frontend_api.py      # API contract consumed by frontend/src/services/api.js
│   ├── schemas.py           # Pydantic request/response schemas
│   ├── safebox.py           # SAFE Box calculation
│   ├── routers/
│   │   ├── admin.py
│   │   ├── teacher.py
│   │   ├── student.py
│   │   └── parent.py
│   └── tuition.db           # SQLite database
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/        # Backend API client
│   │   └── utils/
│   └── package.json
└── package.json             # Root frontend scripts
```

## Prerequisites

- Node.js 18 or newer
- npm
- Python 3.10 or newer

## Installation

### 1. Clone the repository

```powershell
git clone https://github.com/nikethaminethmi-max/SmartTutionManagementSystem.git
cd SmartTutionManagementSystem
```

### 2. Install frontend dependencies

```powershell
cd frontend
npm install
cd ..
```

### 3. Set up the backend environment

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install fastapi uvicorn sqlalchemy pydantic pyjwt bcrypt python-multipart
cd ..
```

## Running the System

Start the backend and frontend in two separate terminals.

### Backend

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend URLs:

- API: http://127.0.0.1:8000
- Swagger documentation: http://127.0.0.1:8000/docs
- OpenAPI schema: http://127.0.0.1:8000/openapi.json

### Frontend

From the repository root:

```powershell
npm run dev
```

Or from the frontend directory:

```powershell
cd frontend
npm run dev
```

Frontend URL:

- http://127.0.0.1:5173

## Demo Accounts

The frontend demo credentials below are not automatically created in the
backend database. To use them with the real API, run the development-only seed
command described below.

| Role | Username / email | Password | Demo page |
| --- | --- | --- | --- |
| Admin | `admin@classcore.lk` | `admin123` | `/admin/dashboard` |
| Teacher | `teacher@classcore.lk` | `teacher123` | `/teacher/dashboard` |
| Student | `student@classcore.lk` (student ID is printed by the seed command) | `student123` | `/student/dashboard` |
| Parent | `parent@classcore.lk` | `parent123` | `/parent/dashboard` |

## Backend Accounts and Authentication

To create the demo accounts in the local SQLite database, run this once from
the backend directory before starting the API:

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python seed_demo_accounts.py
```

The script prints the student ID it assigned, which can also be used to log in.
It does not overwrite existing accounts or passwords. It only runs against
SQLite and is for local development; do not seed these public demo passwords
in a production deployment. In production, register real users or provision
accounts with unique passwords. The frontend-compatible registration route
supports student, teacher, and parent roles; administrator accounts must be
provisioned separately.

`POST /api/auth/login` accepts an email address or student ID and password. It
returns a `{ "user": ..., "token": ... }` response and sets an HttpOnly
`classcore_access_token` cookie for `/api` requests. API clients can use the
returned token or the cookie to authenticate protected requests. Protected
routes enforce role restrictions and scope teacher, student, and parent
access to their assigned classes or linked children.

## Connecting the Frontend to the Backend

The frontend now uses the real API by default. In local development, Vite
forwards `/api` requests to `http://127.0.0.1:8000`. Start the backend and
frontend in separate terminals:

```powershell
# Terminal 1
cd backend
.\venv\Scripts\Activate.ps1
python seed_demo_accounts.py
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000

# Terminal 2, from the repository root
npm run dev
```

Open `http://127.0.0.1:5173`, then sign in with an account that exists in the
backend database. The demo usernames and passwords above are mock accounts and
are not automatically created in the backend database.

Frontend environment variables are read at build/start time:

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_USE_MOCK` | `false` | Set to `true` to use the bundled mock data instead of the backend |
| `VITE_API_BASE_URL` | `/api` | API base URL; use the full backend URL when frontend and backend are hosted separately |
| `VITE_BACKEND_URL` | `http://127.0.0.1:8000` | Vite development proxy target for `/api` |

To customize local settings, copy `frontend/.env.example` to
`frontend/.env.local` and edit the values. Restart Vite after changing
environment variables. For a separately hosted frontend, build it with
`VITE_USE_MOCK=false` and `VITE_API_BASE_URL=https://<your-backend-host>/api`.
Set `CORS_ORIGINS` on the backend to the frontend origin, for example
`https://<your-frontend-host>` (comma-separated if there is more than one).
The frontend sends the login token as a Bearer token and includes credentials
for the backend session cookie.

The backend database URL can be set independently in the backend terminal:

```powershell
$env:DATABASE_URL = "sqlite:///./tuition.db"
```

When unset, the backend uses SQLite at `backend/tuition.db`. The compatibility
API persists frontend-shaped records in the `frontend_records` table and
settings such as risk rules in `frontend_settings`. On reads, it also imports
available legacy SQL records into the compatibility format. Not every
compatibility write is mirrored to every legacy SQL model; use the `/api`
routes consistently for data managed through the frontend-compatible service.

## Production Build

```powershell
cd frontend
npm run build
npm run preview
```

The generated static files are written to `frontend/dist/`.

## Useful Root Commands

```powershell
npm run dev       # Start the Vite frontend
npm run build     # Create a frontend production build
npm run preview   # Preview the production build
```

The root package scripts do not start or manage the Python backend.

## API Overview

The original role-specific routes (`/admin/*`, `/teacher/*`, `/student/*`,
`/parent/*`) and the original `/register` and `/login` routes remain available.
The `/api/*` routes implement the paths used by the existing frontend service
client. These routes return JSON and require authentication except for
registration and login.

| Resource | Endpoints | Access |
| --- | --- | --- |
| Authentication | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/change-password`, `/api/auth/forgot-password` | Public registration/login/logout; signed-in user for password change |
| People and academic structure | CRUD at `/api/teachers`, `/api/students`, `/api/parents`, `/api/grades`, `/api/subjects`, `/api/classes`; `/api/academic-structure`; `/api/students/{id}/details`; parent link/unlink routes | Role-limited; writes generally admin-only |
| Schedules and materials | CRUD at `/api/schedules` and `/api/study-materials` | Read access scoped to assigned classes or linked students; teachers can manage materials for their classes |
| Attendance and risk | `/api/attendance`, `/api/attendance/batch`, `/api/risk-rules` | Attendance for admin/assigned teachers; risk-rule management for admin |
| Alerts | `/api/alerts`, `/api/alerts/{id}/resend` | Admin reads and sends; admin/teacher can create alert records |
| Marks | `/api/marks/verification-queue`, `/api/marks/student-submission`, `/api/marks/student-submissions`, `/api/marks/teacher-entry`; verify/reject routes under `/api/marks/verification-queue/{id}` | Students submit their own marks; teachers/admin review or enter marks, scoped to assigned classes |
| Quizzes | `/api/quizzes`, `/api/quizzes/{id}/questions`, `/api/quizzes/submit`, `/api/question-bank`, `/api/quiz-submissions` | Students take assigned quizzes; teachers/admin manage quizzes and question banks |

CRUD collections support `GET` list, `GET /{id}`, `POST`, `PUT /{id}`, and
`DELETE /{id}` where listed. Administrators can also toggle status with
`PATCH /api/teachers/{id}/toggle-status` and
`PATCH /api/students/{id}/toggle-status`.

Password-reset requests and alert re-sending return HTTP 503 until an email/SMS
delivery provider is configured. Study materials persist metadata and a
supplied URL. Student mark submissions may retain the frontend's base64 data
URL in `reportCardUrl`; no external file-storage service is configured.

### Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/register` | Register a user and role profile |
| POST | `/login` | Log in and receive a JWT access token |

### Administrator

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/admin/classes` | List classes |
| POST | `/admin/classes` | Create a class |
| POST | `/admin/assign-teacher` | Assign or reassign a teacher and update class details |
| GET | `/admin/teachers` | List teachers |

### Teacher

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/teacher/dashboard-stats` | Get teacher dashboard statistics |
| GET | `/teacher/classes/{class_id}/schedule` | View class schedule |
| POST | `/teacher/classes/{class_id}/schedule` | Add a class session |
| GET | `/teacher/classes/{class_id}/students` | List enrolled students |
| POST | `/teacher/classes/{class_id}/tutes` | Add a study-material link |
| POST | `/teacher/attendance` | Bulk submit attendance |

### Student

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/student/dashboard-stats` | Get student dashboard data |
| GET | `/student/classes` | View enrolled classes |
| GET | `/student/attendance` | View attendance records |
| GET | `/student/term-marks` | View term marks |
| POST | `/student/term-marks` | Submit or update term marks |
| GET | `/student/fees` | View fee payments |
| GET | `/student/{student_id}/safebox` | Calculate SAFE Box status |

### Parent

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/parent/dashboard` | View linked child's progress, attendance, marks, and fees |

The returned JWT can be used to authenticate protected endpoints when the
session cookie is not used.

```text
Authorization: Bearer <access_token>
```

## Database

The system uses SQLite and creates the database tables automatically at application startup. The database file is:

```text
backend/tuition.db
```

The SQLAlchemy models cover:

- Users
- Administrators are represented by the user role
- Students
- Teachers
- Parents
- Class batches
- Enrollments
- Class schedules
- Attendance
- Study materials
- Term marks
- Fee payments
- Frontend compatibility records and settings (`frontend_records` and
  `frontend_settings`)

## Backend Compatibility Status

The backend exposes the `/api` service paths used by the existing frontend,
including authenticated CRUD, attendance, configurable risk rules, alert
records, marks review, quizzes, parent-child links, and study materials. These
compatibility records are persistent in the configured database. Existing
role-specific routes remain available as well.

Mock mode remains available by setting `VITE_USE_MOCK=true`. Real API mode is
the default; local development is routed through the Vite `/api` proxy, while
production can point `VITE_API_BASE_URL` directly at the deployed backend.

External email/SMS delivery and external file storage are not configured.
Password-reset and alert re-send operations report service errors rather than
claiming those external actions succeeded. Compatibility data is persisted
separately from most legacy ORM records; changes made through one API surface
are not guaranteed to appear in every other legacy endpoint.

## Development Notes

- Replace the hard-coded JWT secret in `backend/auth.py` before deployment.
- Configure CORS for the final frontend origin. The current backend allows the
  local Vite origins `http://localhost:5173` and `http://127.0.0.1:5173`.
- Do not use SQLite or demo credentials as the sole production database/security setup.
- Use HTTPS and environment variables for secrets in a deployed environment.
- The Vite development server does not currently proxy `/api` to FastAPI.

## License

No license file is currently included. Add one before distributing or publishing the project.
