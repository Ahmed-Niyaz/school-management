# Acadia — School Management System

A full-stack school management platform for small and mid-sized schools. Manage
students, classes, attendance, exams & report cards, and fees — with separate
portals for administrators, teachers, and students.

- **Backend:** Spring Boot 4 (Java 25), Spring Security + JWT, JPA/Hibernate
- **Frontend:** React 19, Vite, Tailwind CSS, React Router
- **Database:** H2 in-memory by default (zero setup) — PostgreSQL supported for production

---

## Quick start (for a demo — no database setup needed)

You need **Java 25+** and **Node 18+**.

**1. Start the backend** (terminal 1):

```bash
cd school-management-backend
./mvnw spring-boot:run
```

The API starts on **http://localhost:8080**. On first run it seeds a full demo
dataset (students, teachers, attendance, exams, marks, fees) automatically.

**2. Start the frontend** (terminal 2):

```bash
cd school-management-frontend
npm install
npm run dev
```

Open the printed URL (usually **http://localhost:5173**).

### Demo logins

The login screen has one-click buttons for each, or sign in manually:

| Role    | Username   | Password     | What they see                                   |
|---------|------------|--------------|-------------------------------------------------|
| Admin   | `admin`    | `admin123`   | Everything — students, academics, fees, reports |
| Teacher | `teacher1` | `teacher123` | Students, attendance, exams & marks             |
| Student | `student1` | `student123` | Own attendance, results, and fee status         |

---

## Feature overview

- **Academics** — academic years, classes, subjects, and sections with class teachers
- **Students** — enrolment, profiles, section assignment, optional student logins; admission-number IDs (`ADM-2026-0001`)
- **Teachers** — admin registers teaching staff with login accounts
- **Attendance** — daily marking per section, with summaries and percentages
- **Exams & Marks** — exams per section, subject-wise marks, auto-graded report cards
- **Fees** — class-based fee structures, payment recording, dues tracking
- **PDF export** — downloadable report cards and fee receipts (branded, print-ready)
- **Dashboards & charts** — role-specific dashboards with enrollment, attendance, and results graphs
- **Dark mode** — full light/dark theme toggle, remembered per user
- **Role-based access** — Admin / Teacher / Student portals with JWT authentication

---

## Running against PostgreSQL (production)

The default in-memory H2 database resets on every restart. To persist data, run
with the `postgres` profile against a PostgreSQL instance.

1. Create a database named `schoolManagementSystem` on `localhost:5432`.
2. Set credentials via environment variables (see `application.yaml`) and start with:

```bash
cd school-management-backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=postgres
```

> **Before deploying:** override the JWT secret with the `JWT_SECRET` environment
> variable and change the default `admin` password after first login.

---

## Project layout

```
sms/
├── school-management-backend/    # Spring Boot REST API
│   └── src/main/java/com/sms/
│       ├── controller/           # REST endpoints
│       ├── service/              # Business logic
│       ├── entity/               # JPA entities
│       ├── repository/           # Data access
│       ├── security/             # JWT + Spring Security
│       └── config/               # DataInitializer (demo seed), SecurityConfig
└── school-management-frontend/   # React + Vite SPA
    └── src/
        ├── api/                  # Axios API clients
        ├── pages/                # Role-based pages
        ├── components/           # Layout + shared UI
        └── context/              # Auth context
```
