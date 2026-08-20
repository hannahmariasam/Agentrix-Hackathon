# CareCompanion

AI-Powered Mental Health Support & Care Coordination Platform.

## Stack
- **Frontend:** React (Vite), Tailwind CSS, Framer Motion, Lucide Icons
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose ODM, MongoDB Atlas)
- **AI Engine:** Groq wrapper (`backend/services/aiService.js`, via `groq-sdk`) for safety
  classification, chat generation, and structured report/journal extraction. Default model
  is `llama-3.3-70b-versatile`. Falls back to an offline heuristic classifier when no
  `GROQ_API_KEY` is configured, so the app is runnable without keys.
- **Auth:** JWT + bcrypt

## Project layout

```
carecompanion/
  backend/
    config/        # MongoDB connection
    models/        # Mongoose schemas (User w/ discriminators, ChatSession, JournalEntry, ...)
    middleware/     # auth (JWT), role checks, error handler
    controllers/    # route handlers per module
    routes/         # Express routers
    services/       # aiService.js — the multi-agent AI wrapper
    utils/          # token, email (Nodemailer), SMS (Twilio)
    server.js
    .env.example
  frontend/
    src/
      pages/        # LandingPage, ImmediateHelp, auth/, client/, psychologist/, admin/
      components/   # Sidebar, AppTour, ProtectedRoute, DashboardLayout
      context/       # AuthContext
      api/           # axios client
    index.html
    vite.config.js
    tailwind.config.js
```

## Getting started

### Backend
```bash
cd backend
cp .env.example .env   # fill in MONGO_URI, JWT_SECRET, GROQ_API_KEY, SMTP_*, TWILIO_*
npm install
npm run dev             # nodemon on http://localhost:5000
```

### Admin account
Admins are not created through the public registration flow (clients/psychologists/clinics
self-register; admins deliberately cannot). Instead, the server auto-creates one verified
Admin account every time it starts up (see `utils/ensureAdmin.js`) — no seed step required.

Default login (override via `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`):
```
email:    admin@gmail.com
password: admin@1000
```

Log in at `http://localhost:3000/signin/admin` (a small "Admin sign in" link sits below the
role buttons on the sign-in page). From there, use **Onboarding Approvals** to verify
Psychologist/Clinic applications.

### Frontend
```bash
cd frontend
npm install
npm run dev              # http://localhost:3000
```

## Key behaviors implemented

- **Immediate Help Gateway** (`/immediate-help`): unauthenticated, ephemeral first-aid chat
  with quick-trigger category pills; nothing is persisted to the DB.
- **Age gate**: client registration blocks age < 18 both client-side (popup) and
  server-side (Mongoose validator on `Client.age`).
- **Provider verification gate**: Psychologist/Clinic accounts are created with
  `isVerified: false` and cannot reach their dashboard until an Admin approves them
  via `/admin/onboarding-queue`.
- **Emergency Safety Automation**: every authenticated chat message is scored by
  `aiService.classifyDistress`; scores at/above the acute threshold trigger an SMS to the
  client's Emergency Contact (if consented) and a high-priority email to their psychologist.
- **Read-only AI Journal**: gated behind a separate hashed "Journal Password"
  (distinct from the account password); no update/edit route is exposed by design.
- **Private practitioner notes** (`PsychologistRecord`) and **private ratings**
  are scoped in controllers to be visible only to the authoring psychologist and Admins.
- **Anonymous feedback**: `Feedback` documents never store a submitter reference.
- **Geo-based clinic search**: MongoDB `2dsphere` index + `$near` query on `Clinic.location`.

## Notes / next steps for a production build
- Add file upload handling (multer + S3/Cloud Storage) for psychologist/clinic license documents.
- Add refresh tokens / session revocation.
- Wire a real PDF export for `/client/report` (currently downloads structured JSON).
- Add automated tests (Jest + Supertest for the API, React Testing Library for the frontend).
- Add input validation (e.g. `express-validator`) on all POST/PATCH bodies.
