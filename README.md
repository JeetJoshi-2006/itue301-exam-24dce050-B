# MedSlot — Multi-Specialty Clinic Appointment Booking System

![Richardson Maturity Model Level 2](https://img.shields.io/badge/Richardson_Maturity_Model-Level_2-2ea44f?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=flat-square)
![MongoDB](https://img.shields.io/badge/Database-MongoDB_%2B_Mongoose-47A248?style=flat-square)
![React](https://img.shields.io/badge/Frontend-React_%2B_Vite-61DAFB?style=flat-square)

MedSlot is a full-stack multi-specialty clinic appointment booking system built with **React + Vite**, **Zustand**, **Node.js + Express**, **MongoDB + Mongoose**, **JWT authentication**, **60-second `node-cache`**, and an asynchronous **`EventEmitter`** reminder service.

---

## Project Structure

```text
medslot/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   └── appointmentController.js
│   ├── events/appointmentEvents.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── services/
│   │   ├── doctorCache.js
│   │   └── reminderService.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── AppointmentForm.jsx
│   │   │   ├── DoctorCard.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── services/api.js
│   │   ├── store/authStore.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Setup & Local Run Instructions

### 1. Environment Configuration
Copy the example environment files (or verify `.env` values):
- `backend/.env` (see `backend/.env.example`):
  ```env
  PORT=5001
  MONGO_URI=mongodb://127.0.0.1:27017/medslot
  JWT_SECRET=replace_with_a_long_random_secret
  JWT_EXPIRES_IN=1d
  ```
- `frontend/.env` (see `frontend/.env.example`):
  ```env
  VITE_API_URL=http://localhost:5001/api/v1
  ```

### 2. Install Dependencies & Seed Database
```bash
# Backend
cd backend
npm install
npm run seed

# Frontend
cd ../frontend
npm install
```

### 3. Run Locally
```bash
# Terminal 1 — Backend (http://localhost:5001)
cd backend
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

### 4. Production Build Verification (`DoctorPanel` Lazy Chunk)
```bash
cd frontend
npm run build
```
`DoctorPanel` is loaded via `React.lazy` and `Suspense`, emitting a dedicated JavaScript chunk (`dist/assets/DoctorPanel-*.js`) separate from the main application bundle.

| Asset | Purpose | Raw Size | Gzip Size |
| --- | --- | --- | --- |
| `dist/index.html` | App HTML entry | 0.44 kB | 0.30 kB |
| `dist/assets/index-CF2Nfoib.css` | Application styles | 6.67 kB | 1.91 kB |
| `dist/assets/DoctorPanel-A5FZ2gW9.js` | Lazy-loaded `DoctorPanel` chunk | 2.66 kB | 1.09 kB |
| `dist/assets/index-CTUmefeI.js` | Main React application bundle | 343.84 kB | 111.42 kB |

---

## Seeded Demo Credentials (Password: `Password@123`)

| Role | Email | Notes |
| --- | --- | --- |
| Patient | `patient1@medslot.com` | Ananya Patel |
| Patient | `patient2@medslot.com` | Kabir Mehta |
| Doctor | `aarav.sharma@medslot.com` | Dr. Aarav Sharma · Cardiology · ₹800 · Available |
| Doctor | `priya.nair@medslot.com` | Dr. Priya Nair · Dermatology · ₹600 · Available |
| Doctor | `rohan.verma@medslot.com` | Dr. Rohan Verma · Orthopedics · ₹1000 · Available |
| Doctor | `meera.iyer@medslot.com` | Dr. Meera Iyer · Pediatrics · ₹500 · Unavailable |

---

## REST API Endpoints (Richardson Maturity Model — Level 2)

Resource-oriented URIs with standard HTTP methods (`GET`, `POST`, `PATCH`) and semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`):

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (always forces `role: "patient"`, returns `201`; duplicate email returns `409 Conflict`). |
| `POST` | `/api/v1/auth/login` | Public | Verify bcrypt password and issue JWT (`200 OK` or `401 Unauthorized`). |
| `GET` | `/api/v1/doctors` | Public | List doctors; cached for 60s via `node-cache` (`X-Cache: HIT` / `MISS`). |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle/set own availability and invalidate doctor listing cache. |
| `POST` | `/api/v1/appointments` | Patient | Validate rules, compute fee on backend (`100%` in-person / `80%` rounded video), prevent double-booking (`409`), emit async reminder, return `201`. |
| `GET` | `/api/v1/appointments/my` | Patient | Return logged-in patient's appointments. |
| `GET` | `/api/v1/appointments/doctor` | Doctor | Return appointments assigned to the logged-in doctor. |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner Patient | Cancel own `booked` appointment (`403` for non-owners). |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance own appointment through `booked → checked-in → in-consultation → completed` (`403` for other doctors). |

### Duplicate Email Status Decision
Registering with an already-registered email consistently returns **`409 Conflict`** (`{ success: false, message: "An account with this email already exists." }`).

### Double-Booking Protection
`Appointment` uses a compound index `{ doctorId: 1, date: 1, timeSlot: 1, status: 1 }` and a **partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` for active statuses (`booked`, `checked-in`, `in-consultation`, `completed`). Concurrent requests racing for the same slot are atomically enforced at the MongoDB index level, returning `409 Conflict` to the losing request while allowing cancelled slots to be re-booked.

---

## Phase 8 — Performance & Scaling Analysis

### Measured Local Cache Comparison (`GET /api/v1/doctors`)
Measured against local MongoDB (`mongodb://127.0.0.1:27017/medslot`) across 3 cache `MISS` requests (initial load + post-invalidation) and 3 cache `HIT` requests:

| Group | Request 1 | Request 2 | Request 3 | Average |
| --- | --- | --- | --- | --- |
| `X-Cache: MISS` | 3.07 ms | 1.10 ms | 0.72 ms | **1.63 ms** |
| `X-Cache: HIT` | 0.81 ms | 0.37 ms | 0.26 ms | **0.48 ms** |

Cache hits serve the serialized doctor list directly from process memory (`node-cache`, 60s TTL), avoiding a MongoDB query round-trip and reducing response time.

### Scaling to Three Backend Instances Behind a Load Balancer

1. **Per-process `node-cache` locality**:
   Each Node.js instance maintains its own isolated in-memory `node-cache`. A client routed to Instance A may receive a `HIT` while the next request routed to Instance B encounters a `MISS` and queries MongoDB again.
2. **Cross-instance stale cache after invalidation**:
   When a doctor updates availability (`PATCH /api/v1/doctors/:id`) on Instance A, only Instance A's `node-cache` key is invalidated. Instances B and C continue serving stale availability data until their 60-second TTL expires, potentially causing patients to attempt bookings against an unavailable doctor.
   - **Production solution**: Replace process-local `node-cache` with a shared distributed cache such as **Redis** so all instances read from and invalidate a single cache store (or broadcast invalidation via Redis Pub/Sub).
3. **Process-local `EventEmitter` background work**:
   Each instance owns an independent in-memory `EventEmitter`. Events emitted on Instance A are never visible to Instances B or C, and pending in-memory work is lost if that process restarts or crashes after returning HTTP `201`.
   - **Production solution**: Use a durable shared message broker or job queue (e.g., **BullMQ / Redis**, **RabbitMQ**, or **AWS SQS**) so reminder jobs are persisted, retried safely on failure, and processed across worker instances.
