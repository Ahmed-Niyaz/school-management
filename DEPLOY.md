# Deploying Acadia (free, single container)

The whole app — React frontend, Spring Boot API, and an in-memory H2 database —
ships as **one Docker image**. There's no separate database to provision: demo
data is re-seeded every time the container starts, which is ideal for a repeatable
live demo.

---

## 1. Test it locally first

```bash
# from the repo root (where the Dockerfile is)
docker build -t acadia .
docker run -p 8080:8080 acadia
```

Open **http://localhost:8080** — you should see the landing page. Click **Login**
and sign in with a demo account (below). Hard-refresh on a deep page (e.g.
`/students`) to confirm routing works.

**Demo logins:** `admin / admin123` · `teacher1 / teacher123` · `student1 / student123`

---

## 2. Deploy to a free host

### Option A — Render (recommended, simplest)
1. Push this repo to GitHub.
2. On [render.com](https://render.com) → **New → Web Service** → connect the repo.
3. Settings:
   - **Runtime / Language:** Docker (Render auto-detects the root `Dockerfile`).
   - **Instance type:** Free.
   - **Environment variable:** `JWT_SECRET` = a long random string (32+ chars).
     *(`PORT` is provided automatically — the app already reads it.)*
4. Create the service. First build takes a few minutes; you get a public
   `https://<name>.onrender.com` URL.

### Option B — Koyeb or Fly.io
Both accept the same root `Dockerfile` on their free tiers.
- **Koyeb:** New App → Docker/GitHub → free nano instance → set `JWT_SECRET`.
- **Fly.io:** `fly launch` (detects the Dockerfile) → set `fly secrets set JWT_SECRET=...`
  → bump the VM to **512 MB** RAM (`fly scale memory 512`).

---

## 3. Live-demo checklist (important)

- **Cold starts:** free tiers sleep after ~15 min idle and take **~50 seconds** to
  wake. **Open the URL ~2 minutes before you present** so it's warm. Optionally set
  up a free [UptimeRobot](https://uptimerobot.com) monitor pinging the URL every
  5–10 min during the pitch window.
- **Memory:** free instances are **512 MB**. The image already caps the JVM heap
  (`-XX:MaxRAMPercentage=75`) to fit. If it OOMs on a tighter host, lower it.
- **Data resets** on every restart/redeploy (in-memory H2) — re-seeded automatically,
  so the demo always looks the same. To persist data instead, run the backend with
  the `postgres` profile against a free Postgres (Neon/Supabase) — not needed for the demo.
- **Custom school name / principal:** edit `school-management-frontend/src/config/brand.js`
  before building.

---

## How it works (one image, one origin)
- The Dockerfile builds the React app, drops it into Spring's
  `src/main/resources/static/`, and packages a single runnable jar.
- `SpaForwardingConfig` serves those static files and falls back to `index.html`
  for client-side routes (so deep links / refreshes work).
- Security: `/api/**` stays JWT-protected; everything else (the static SPA) is public.
- Same origin → **no CORS**, **no second URL**, nothing else to configure.
