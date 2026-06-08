# Acadia — Pitch Sheet

## The one-liner
**Acadia is an all-in-one school management platform that replaces scattered
registers, spreadsheets and paper report cards with a single, simple system.**

## The problem
Small and mid-sized schools run on paper and disconnected Excel files: attendance
registers, mark sheets, fee ledgers, hand-written report cards. It's slow, error-prone,
and gives the principal no real-time picture of the school.

## Who it's for
Local and regional K–12 schools that want something affordable and easy — no IT team required.

## What it does
| Role | What they get |
|------|----------------|
| **Admin / Principal** | Full control: academic years, classes, sections, **teachers**, students, fees — plus dashboards showing enrollment, attendance and fee status at a glance. |
| **Teacher** | Mark daily attendance, create exams, enter marks once (grades auto-calculated). |
| **Student** | Personal portal: attendance %, results with trend charts, and fee status. |

**Highlights**
- 📄 **One-click PDF** report cards *and* fee receipts — branded and print-ready
- 📊 **Dashboards with charts** for every role
- 🌙 **Light & dark mode**
- 🔐 **Secure role-based logins** (JWT) — admin, teacher, student portals are separate
- 🎓 Auto-graded report cards, admission-number student IDs, attendance summaries

## Live demo
- **URL:** `https://<your-app>.onrender.com`  *(fill in after deploying — see DEPLOY.md)*
- **Logins:** `admin / admin123` · `teacher1 / teacher123` · `student1 / student123`

### 2-minute demo script
1. **Landing page** → click **Login**.
2. **Admin:** dashboard charts → **Teachers** (register one live) → **Fees** → download a **receipt PDF**.
3. **Teacher** (`teacher1`): **Attendance** → mark a section; **Exams** → enter marks.
4. **Student** (`student1`): **My Results** → **Download report card PDF**; **My Attendance** chart.
5. Toggle **dark mode** (top-right) to show the polish.

## Why Acadia
- **Everything in one place** — no juggling apps or spreadsheets.
- **Zero-friction setup** — runs as a single deployment; nothing to install for the school.
- **Parents get real documents** — proper PDF report cards and receipts, not handwritten slips.
- **Built on a proven stack** — Spring Boot + React; secure, fast, and ready to grow.

## Tech (for the technical buyer)
Spring Boot 4 / Java 25 API · React 19 + Tailwind UI · JWT auth · ships as one Docker image.

## Roadmap (next, post-pitch)
- Bulk **CSV student import** (onboard a whole school in minutes)
- **Parent portal** + SMS/email alerts (attendance, fee reminders, results)
- **Online fee payment** (Razorpay/UPI) with auto-receipts
- **Class rank & multi-term aggregation** on report cards
- Search + pagination for large rosters
