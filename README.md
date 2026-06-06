# SecureCare – Secure Healthcare Booking & Treatment Management System

A full-stack university-grade web application for managing patient-doctor appointments, treatment cycles, prescriptions, follow-ups, and notifications.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, React 19, Tailwind CSS |
| State Management | React Query (TanStack Query) |
| Forms & Validation | React Hook Form + Zod |
| HTTP Client | Axios |
| Charts | Recharts |
| PDF Export | jsPDF |
| Toast Notifications | react-hot-toast |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Authentication | JWT + bcryptjs |
| Email | Nodemailer (Gmail SMTP) |
| Cron Jobs | node-cron |
| Security | Helmet, express-rate-limit, mongo-sanitize |

---

## Quick Start

```bash
# Backend
cd backend && npm install && npm run seed && npm run dev

# Frontend (new terminal)
cd frontend && npm install && npm run dev
```

Visit: http://localhost:3000

---

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@healthcare.com | adminpassword123 |
| Doctor | sarah.connor@healthcare.com | doctorpassword123 |
| Patient | arthur.dent@galaxy.com | patientpassword123 |
