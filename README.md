# 🎓 ClassCore – Smart Tuition Management System

### A Full-Stack Tuition Institute Management Platform

**Manage Classes. Monitor Performance. Support Better Learning.**

ClassCore is a full-stack tuition institute management system designed to simplify academic administration and improve communication between administrators, teachers, students and parents.

The platform provides a centralized environment for managing students, teachers, classes, attendance, academic marks, quizzes, study materials, fee records and academic-risk monitoring.

It combines a modern React frontend with a Python FastAPI backend and SQLite database.

---

## 📌 Project Overview

ClassCore aims to digitize the daily operations of tuition institutes through a centralized web-based management platform.

The system provides separate dashboards and functionalities based on user roles, ensuring that each user can access the information and tools relevant to them.

One of its key features is the **SAFE Box Academic-Risk Monitoring System**, which evaluates student attendance and academic performance to help identify students who may require additional academic support.

## 👥 User Roles & Access

The system supports four main user roles.

### 1. Administrator

- Manage teachers, students and parents.
- Manage grades, subjects and classes.
- Assign teachers to classes.
- Manage class schedules.
- Configure academic-risk rules.
- Manage alerts and notifications.
- Review student academic information.
- Manage the overall tuition institute system.

### 2. Teacher

- Access assigned classes.
- View enrolled students.
- Manage class attendance.
- Submit and manage student marks.
- Create and manage quizzes.
- Manage quiz question banks.
- Share study materials.
- Monitor student academic performance.

### 3. Student

- Access personal academic dashboard.
- View enrolled classes.
- Check class schedules.
- Access study materials.
- View attendance records.
- View academic marks.
- Submit term marks and report-card information.
- Participate in assigned quizzes.
- View personal fee information.
- Monitor academic-risk status through SAFE Box.

### 4. Parent

- Access linked student information.
- Monitor children's academic progress.
- View attendance records.
- View academic marks.
- Access class schedules.
- View study materials.
- Monitor fee information.
- Check academic-risk information.

---

## ✨ Main Features

### 🔐 1. Authentication & Security

- JWT-based authentication.
- Role-based access control.
- Secure password hashing using bcrypt.
- Protected API endpoints.
- User-specific dashboards.
- Parent and child account linking.
- Session authentication using HTTP-only cookies.

### 📊 2. Dashboard & Analytics

Provides role-specific dashboards with relevant academic information.

- Administrator dashboard.
- Teacher dashboard.
- Student dashboard.
- Parent dashboard.
- Academic performance summaries.
- Attendance information.
- Class and student information.

### 👨‍🎓 3. Student Management

- Register and manage students.
- View student profiles.
- Manage student academic information.
- Organize students by grade and class.
- Manage student records.
- Link parents with their children.

### 👨‍🏫 4. Teacher Management

- Manage teacher accounts.
- Organize teaching assignments.
- Assign teachers to classes.
- Manage teacher access and responsibilities.
- Support teacher-specific dashboards.

### 📚 5. Class & Academic Management

- Create and manage class batches.
- Organize grades and subjects.
- Assign teachers to classes.
- Manage academic structures.
- Maintain class information.

### 📅 6. Attendance Management

- Record student attendance.
- Submit attendance records in bulk.
- View attendance history.
- Monitor individual student attendance.
- Allow students and parents to view relevant attendance information.

### 📝 7. Academic Marks & Results

- Submit student term marks.
- Allow teachers to enter marks.
- Provide a student mark-submission workflow.
- Review submitted marks.
- Verify or reject student submissions.
- Display academic information through role-specific dashboards.

### 🧠 8. SAFE Box – Academic-Risk Monitoring

SAFE Box is an academic-risk monitoring feature designed to identify students who may require additional attention.

The system evaluates student attendance and academic marks to determine an academic-risk status.

Key capabilities:

- Monitor student attendance.
- Evaluate academic performance.
- Calculate student academic-risk status.
- Provide administrators with configurable risk rules.
- Help teachers and parents identify students who may need academic support.

The system includes legacy SAFE Box calculations and administrator-managed risk rules through the backend API.

### 🧩 9. Quiz Management System

- Create and manage quizzes.
- Maintain a question bank.
- Organize quiz questions.
- Assign quizzes to students.
- Allow students to participate in quizzes.
- Submit quiz answers.
- Perform server-side quiz scoring.
- Store quiz submissions.

### 📖 10. Study Materials Management

- Allow teachers to share study materials.
- Organize learning resources.
- Store study-material links.
- Allow students and linked parents to access relevant resources.

### 💰 11. Fee Management

- Maintain student fee records.
- Record fee payment information.
- View personal fee information.
- Allow parents to monitor linked students' fee information.
- Support administrative fee management.

### 🔔 12. Alerts & Notifications

- Manage alert records.
- Support administrative alert management.
- Allow teachers and administrators to create alerts.
- Provide alert re-sending endpoints.

*Note: External email and SMS delivery require an additional configured provider.*

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React 18 | Frontend development |
| Vite 6 | Development server and build tool |
| React Router 6 | Frontend routing |
| Tailwind CSS | UI styling |
| Recharts | Data visualization |
| Lucide React | Icons |
| Python 3.10+ | Backend development |
| FastAPI | REST API development |
| SQLAlchemy | Database ORM |
| SQLite | Database management |
| PyJWT | JWT authentication |
| bcrypt | Password hashing |
| Pydantic | Data validation |

---

## 🏗️ System Architecture

ClassCore follows a frontend-backend architecture.

```text
             CLASSCORE TUITION MANAGEMENT SYSTEM
                           |
                  REACT FRONTEND
                           |
             ---------------------------
             |           |             |
         ADMIN        TEACHER       STUDENT
             |           |             |
             ----------- | -------------
                        PARENT
                           |
                      REST API
                           |
                     FASTAPI
                           |
                -------------------
                |                 |
           AUTHENTICATION     API ROUTES
                |                 |
                -------------------
                           |
                     SQLALCHEMY
                           |
                       SQLITE
                           |
                 ACADEMIC DATA STORAGE
```

---

## 📁 Project Structure

```text
SmartTutionManagementSystem/
│
├── backend/
│   │
│   ├── main.py                 # FastAPI application
│   ├── auth.py                 # Password hashing and JWT
│   ├── dependencies.py         # Authentication dependencies
│   ├── database.py             # SQLAlchemy and SQLite setup
│   ├── models.py               # Database models
│   ├── compat_models.py        # Compatibility data models
│   ├── frontend_api.py         # Frontend API integration
│   ├── schemas.py              # Pydantic schemas
│   ├── safebox.py              # SAFE Box calculations
│   │
│   ├── routers/
│   │   ├── admin.py
│   │   ├── teacher.py
│   │   ├── student.py
│   │   └── parent.py
│   │
│   ├── seed_demo_accounts.py   # Demo account creation
│   └── tuition.db              # SQLite database
│
├── frontend/
│   │
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/           # Backend API client
│   │   └── utils/
│   │
│   ├── package.json
│   └── ...
│
├── package.json                # Root frontend scripts
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure the following are installed:

- Node.js 18 or newer
- npm
- Python 3.10 or newer
- Visual Studio Code (recommended)

### Step 1 – Clone the Repository

```bash
git clone https://github.com/nikethaminethmi-max/SmartTutionManagementSystem.git
```

Navigate into the project:

```bash
cd SmartTutionManagementSystem
```

### Step 2 – Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

### Step 3 – Set Up the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate the environment.

**Windows PowerShell:**

```powershell
.\venv\Scripts\Activate.ps1
```

Upgrade pip:

```bash
python -m pip install --upgrade pip
```

Install backend dependencies:

```bash
pip install fastapi uvicorn sqlalchemy pydantic pyjwt bcrypt python-multipart
```

Return to the root project directory:

```bash
cd ..
```

---

## ▶️ Running the Application

The frontend and backend must run in two separate terminals.

### Terminal 1 – Start Backend

```bash
cd backend
```

Activate the virtual environment:

```powershell
.\venv\Scripts\Activate.ps1
```

Create local demo accounts:

```bash
python seed_demo_accounts.py
```

Start the FastAPI server:

```bash
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend URL:

```text
http://127.0.0.1:8000
```

API Documentation:

```text
http://127.0.0.1:8000/docs
```

OpenAPI Schema:

```text
http://127.0.0.1:8000/openapi.json
```

### Terminal 2 – Start Frontend

From the main project directory:

```bash
npm run dev
```

Frontend URL:

```text
http://127.0.0.1:5173
```

Open the frontend URL in your browser to access ClassCore.

---

## 🔑 Demo Login Credentials

The following demo accounts can be created using the local development seed script.

Run this command inside the backend directory:

```bash
python seed_demo_accounts.py
```

| Role | Email | Password |
|---|---|---|
| Administrator | admin@classcore.lk | admin123 |
| Teacher | teacher@classcore.lk | teacher123 |
| Student | student@classcore.lk | student123 |
| Parent | parent@classcore.lk | parent123 |

**Important:**

- These are development-only demo credentials.
- The student ID is printed by the seed script and can also be used for student login.
- The demo accounts are not automatically created in a fresh database.
- Do not use these passwords in a production deployment.

---

## 🔌 Frontend & Backend Configuration

The frontend communicates with the backend using REST API endpoints.

Frontend environment variables:

| Variable | Default | Description |
|---|---|---|
| `VITE_USE_MOCK` | `false` | Enables bundled mock data when set to `true` |
| `VITE_API_BASE_URL` | `/api` | Backend API base URL |
| `VITE_BACKEND_URL` | `http://127.0.0.1:8000` | Vite development proxy target |

For local configuration, copy:

```text
frontend/.env.example
```

To:

```text
frontend/.env.local
```

The backend supports SQLite by default.

Default database location:

```text
backend/tuition.db
```

You can configure the database URL through:

```powershell
$env:DATABASE_URL = "sqlite:///./tuition.db"
```

---

## 🔗 API Overview

The backend provides REST API endpoints for the system's main modules.

| Module | Main Endpoints |
|---|---|
| Authentication | `/api/auth/login`, `/api/auth/register`, `/api/auth/logout` |
| Teachers | `/api/teachers` |
| Students | `/api/students` |
| Parents | `/api/parents` |
| Grades | `/api/grades` |
| Subjects | `/api/subjects` |
| Classes | `/api/classes` |
| Schedules | `/api/schedules` |
| Study Materials | `/api/study-materials` |
| Attendance | `/api/attendance` |
| Academic Marks | `/api/marks` |
| Quizzes | `/api/quizzes` |
| Question Bank | `/api/question-bank` |
| Fees | `/api/fees` |
| Academic Risk Rules | `/api/risk-rules` |
| Alerts | `/api/alerts` |

For the complete API endpoint documentation, run the backend and visit:

```text
http://127.0.0.1:8000/docs
```

---

## 🗄️ Database Management

ClassCore uses SQLite with SQLAlchemy ORM.

The database tables cover:

- Users
- Administrators
- Students
- Teachers
- Parents
- Class batches
- Enrollments
- Class schedules
- Attendance records
- Study materials
- Term marks
- Fee payments
- Frontend compatibility records
- Frontend settings

The database tables are initialized automatically when the backend starts.

---

## 🧪 Production Build

To create a production build of the frontend:

```bash
cd frontend
npm run build
```

The generated files are stored in:

```text
frontend/dist/
```

To preview the production build:

```bash
npm run preview
```

---

## 🔐 Security Considerations

The application includes:

- JWT-based authentication.
- bcrypt password hashing.
- Role-based API authorization.
- Protected API routes.
- HTTP-only authentication cookies.
- Parent-child access restrictions.
- Environment-based frontend configuration.

Before production deployment:

1. Replace the development JWT secret with a strong secret.
2. Configure allowed CORS origins.
3. Use HTTPS.
4. Avoid exposing database files.
5. Replace demo accounts with real user accounts and secure passwords.
6. Configure appropriate database backups.
7. Configure external email and SMS providers if those features are required.

---

## ⚠️ Development Notes

- SQLite is configured as the default database.
- Mock mode is available through `VITE_USE_MOCK=true`.
- Real API mode is the default.
- Local development uses the Vite `/api` proxy configuration.
- Email and SMS delivery providers are not configured by default.
- External file storage is not currently configured.
- The legacy SAFE Box calculation and configurable risk-rule implementation can use different thresholds.

---

## 🎯 Project Objectives

- Digitize tuition institute administration.
- Improve student information management.
- Simplify teacher and class management.
- Improve attendance monitoring.
- Support academic performance tracking.
- Identify students who may need additional academic support.
- Provide parents with better visibility into student progress.
- Centralize tuition fee information.
- Improve communication between teachers, students and parents.

---

## 🚀 Future Enhancements

Potential improvements for future versions include:

- Automated email and SMS notifications.
- Online payment gateway integration.
- Advanced academic analytics.
- Enhanced SAFE Box reporting.
- Automated report-card generation.
- Additional learning analytics.
- Cloud-based deployment.
- Automated database backups.
- Mobile application integration.

---

## 👨‍💻 Development Team

Developed as a university software development project by a team of three members.

**Technologies:** React, TypeScript, Python, FastAPI and SQLite.


---

## 📄 License

No license file is currently included in this repository. Add an appropriate license before distributing the project.

---

**ClassCore – Making Tuition Management Smarter.**
