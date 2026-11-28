# ClassCore — Smart Tuition Management System (Frontend)

ClassCore is a responsive React single-page application for Administrators, Teachers, Students, and Parents. It connects to the FastAPI backend in the SmartTutionManagementSystem project.

---

## Tech Stack
- **Framework:** React 18 + Vite (JSX)
- **Routing:** React Router v6 (Nested routes, Protected routes, Code-splitting via `React.lazy`)
- **Styling:** Tailwind CSS + custom brand tokens
- **Icons:** Lucide React
- **Data Visualizations:** Recharts
- **Typography:** Inter (Google Fonts)
- **State & Context:** React Context for authenticated session state and toast notifications
- **Service Architecture:** Centralized FastAPI access via `src/services/api.js`; the JWT is sent as a Bearer token

---

## Design System & Theme Tokens
- **Light Navy:** `#2E5A88` (Primary actions, headings, key highlights)
- **Dark Navy:** `#0C263B` (Sidebar, footer, dark containers)
- **Cornflower Blue:** `#4F7CBC` (Active elements, focus rings, link accents)
- **Ice Blue:** `#CADCF7` (Card tints, subtle badges, light accents)
- **Page Background:** `#EEF4FC` (Light modern dashboard background)
- **Sage Gray:** `#BAC9C1` (Borders, neutral dividers, subtle elements)
- **Olive Green:** `#4A7123` (Safe risk status, success actions)
- **Accessibility:** WCAG 2.2 AA compliant with minimum 4.5:1 text contrast and accessible `<RiskBadge />` with color, icon, and text indicators.

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Run the FastAPI backend

In a second terminal, activate the backend project's virtual environment and start its API:

```powershell
cd C:\SmartTutionManagementSystem\backend
.\venv\Scripts\Activate.ps1
uvicorn main:app --reload --port 8000
```

The frontend defaults to `http://localhost:8000`. To use another backend URL, set
`VITE_API_BASE_URL` before starting Vite. The backend's CORS configuration must
allow the frontend origin (`http://localhost:5173` by default).

### Backend-connected screens

The role dashboards use live FastAPI endpoints. The API currently supports
dashboard data for all four roles, admin class/teacher listing, student academic
records, teacher schedules/attendance/material uploads, and account registration
and login. Other screens are temporarily disabled rather than showing mock data;
the backend does not yet expose the required API routes for them. Password
recovery is also not available in the backend.

### 4. Build for Production
```bash
npm run build
```

---

## Accounts

Sign in using an email and password registered in the backend database. The
backend login endpoint accepts email addresses (not student IDs).

---

## Legacy page inventory (disabled in live mode)

The descriptions below document the original mock-driven prototype. Only the
role dashboards are active against the connected backend; other routes are
intentionally disabled until the backend implements their APIs.

### Public & Authentication Pages
- `/login`: Split-panel login with animated sky-blue left panel and gradient right panel, password visibility toggle, and inline validations.
- `/register`: User registration with role selection.
- `/forgot-password`: Redirects to login because the backend has no password recovery endpoint.
- `/403`: Role-based access denied page with redirect.
- `/404`: Not found error page.

### Administrator Pages (`/admin`)
- `Dashboard`: Stat cards, Risk donut chart, recent activity feed, unlinked parent warning banner.
- `Teachers`: Search, status filter, Add/Edit Teacher modal, and activation toggles.
- `Grades, Subjects & Classes`: Tabs for Grades, Subjects, and Classes with teacher assignments.
- `Students Directory`: Search, risk badge filtering, Add/Edit student form with Student & Guardian sections, Sri Lankan phone validation.
- `Parent Links`: Link/unlink student accounts to parent guardians with multi-student support.
- `Schedules`: Dual Weekly Timetable and List views for class and hall assignments.
- `Risk Rules`: Threshold and weighting configuration with a live "Test a Scenario" interactive preview.
- `Alert Log`: Audit history of SMS/Email guardian alerts with retry actions.
- `Student Detail`: Comprehensive student record view with attendance log, marks history, quiz results, and risk status transition audit timeline.
- `Profile`: User details, password change form, and account settings.

### Teacher Pages (`/teacher`)
- `Dashboard`: Scoped classes, today's teaching schedule, and quick-action intervention widget.
- `Attendance`: Manual roll-call grid with risk re-evaluation, bulk CSV/Excel upload with error row preview highlighting, and QR scanner UI.
- `Marks`: Test marks entry and report-card verification queue with image proof inspection.
- `Quizzes`: Schedule active quizzes, question bank CRUD, and class result roster.
- `Study Materials`: Upload and manage lecture notes (PDF validation with progress indicator).
- `Students Needing Attention`: Filterable priority list of Warning and At-Risk students.
- `Schedule`: 7-day weekly timetable of assigned classes and halls.
- `Student Detail`: Full academic and risk audit history for assigned students.
- `Profile`: Teacher account settings and password update.

### Student Pages (`/student`)
- `Dashboard`: Enrolled classes, attendance %, average marks, own risk explanation card, upcoming quizzes.
- `Attendance & Marks`: Longitudinal marks line chart with 50% pass benchmark, marks history, and attendance records.
- `Submit Marks`: Upload test results with report-card photo proof and live verification tracking.
- `Quizzes Hub & Taking Screen`: 10 randomized questions with timer, progress bar, submit confirmation, score summary, and answer review.
- `Study Materials`: Browse and download course PDF notes.
- `Schedule`: Weekly lecture timetable for enrolled class batch.
- `Profile`: Student credentials and password management.

### Parent Pages (`/parent`)
- `Dashboard`: Linked student switcher, progress stats with single-sourced data, attendance progress bar with 80% Safe target marker, "Why this status" risk explanation card, recent alerts card, and marks summaries.
- `Alerts`: Full notification log of risk changes, weekly summaries, and delivery results with modal detail view.
- `Schedule`: Class schedule and hall locations for linked children.
- `Profile`: Guardian account details and password change form.

---

## Shared Utilities

- **`src/utils/calc.js`**: Central calculation helpers — `calculateAttendancePercent`, `calculateAverageMarks`, `evaluateRiskStatus`, `getRiskExplanation`, `formatDateDDMMYYYY`. All dashboard pages use these for consistent data display.
- **`src/config/riskRules.js`**: Single-source risk thresholds and weighting config shared across all roles.
- **`src/services/api.js`**: Centralized FastAPI client with JWT authorization and explicit errors when an endpoint is unavailable.

## UI Consistency Rules

- Sidebar: 240px (`w-[240px]`), dark navy, cornflower active state.
- Content area: `max-w-[1200px]`, `p-6`, `gap-6` between cards.
- Minimum text size: 13px across all pages (no `text-[10px]` or `text-[11px]`).
- Typography: Inter with `tabular-nums` for numeric data (no monospace).
- Stat card icon tiles: ice blue `#CADCF7` or sage `#BAC9C1` for neutral metrics; green/amber/red reserved for risk status only.
- Neutral info badges (Info icon, `#64748B` text) replace misleading red/green arrows for non-trend data.
- Header action buttons: 40px height (`h-10 px-4`), primary filled navy, secondary outlined.
- All dates displayed as `DD/MM/YYYY` format.
