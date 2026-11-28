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
| Administrator | Manage classes, assign/reassign teachers, view teachers and class lists |
| Teacher | View class students, add schedules, upload material links, submit attendance, view dashboard statistics |
| Student | View attendance, term marks, enrolled classes, fees, submitted marks, and SAFE Box status |
| Parent | View linked child information, attendance summary, term marks, fees, and SAFE Box status |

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
- Responsive React interface

## SAFE Box Risk Status

The SAFE Box algorithm uses attendance and term marks:

| Status | Condition |
| --- | --- |
| High Risk | Attendance is below 75%, or average term marks are below 40 |
| Medium Risk | Attendance is between 75% and 85%, or latest term average dropped by more than 15 points |
| Safe | Attendance is above 85% and average term marks are at least 50 |

If no attendance sessions exist, attendance is treated as 0% for risk calculation.

## Project Structure

```
SmartTutionManagementSystem/
├── backend/
│   ├── main.py              # FastAPI application and public routes
│   ├── auth.py              # Password hashing and JWT generation
│   ├── dependencies.py      # Authentication and role dependencies
│   ├── database.py          # SQLAlchemy and SQLite configuration
│   ├── models.py            # Database models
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

Use existing database accounts for testing, or register a user through `/register`.

| Role | Example email | Example password |
| --- | --- | --- |
| Administrator | admin@test.com | password123 |
| Teacher | teacher@test.com | password123 |
| Student | student@test.com | password123 |
| Parent | parent@test.com | password123 |

Demo credentials are only suitable for local development. The registered account must have the matching role and, for teacher/student/parent dashboards, a corresponding profile record in the SQLite database.

## Frontend Configuration

The frontend API base URL can be configured with:

```text
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Create `frontend/.env` if a custom backend address is required. The default API address is `http://localhost:8000`.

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

Include the returned JWT token as a bearer token for protected endpoints:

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

## Current Implementation Status

Implemented:

- Authentication and JWT authorization
- Role-protected API routes
- Admin class and teacher views
- Teacher schedule, attendance, material, and dashboard operations
- Student marks, attendance, classes, fees, dashboard, and SAFE Box operations
- Parent dashboard
- React role-based routing and dashboards

Not implemented or limited:

- Password recovery
- Password change
- Full student, teacher, and parent CRUD in the frontend
- Grade and subject CRUD
- General schedule CRUD outside class-specific teacher operations
- Risk-rule editing
- Alert history and alert sending
- Detailed student-profile backend endpoint
- Quiz storage and quiz-generation API are not integrated into a complete student/teacher quiz workflow
- Multiple-parent-child selection; the parent endpoint currently uses the first linked child

## Development Notes

- Replace the hard-coded JWT secret in `backend/auth.py` before deployment.
- Configure CORS for the final frontend origin.
- Do not use SQLite or demo credentials as the sole production database/security setup.
- Use HTTPS and environment variables for secrets in a deployed environment.
- The frontend currently communicates directly with FastAPI; no reverse proxy is configured.

## License

No license file is currently included. Add one before distributing or publishing the project.
