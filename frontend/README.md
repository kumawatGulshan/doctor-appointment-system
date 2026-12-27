# Frontend Application — Setup & Overview Guide

This frontend application is built with **React JS**, **Vite**, **React Router v6**, and **Tailwind CSS**. It provides responsive, role-tailored dashboards and pages connecting with the Spring Boot backend.

---

## 1. Quick Start

### Prerequisites
- Node.js (v18+)
- Backend running on `http://localhost:8080`

### Installation & Running
```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies (already initialized)
npm install

# Start the Vite development server (runs on port 3000)
npm run dev
```

The frontend runs at:
```
http://localhost:3000
```
API calls are automatically proxied via Vite from `/api/*` to `http://localhost:8080/*`.

---

## 2. Implemented Features & Architecture

### Role-Based Dashboards
1. **Admin Dashboard (`/admin/dashboard`)**:
   - Review and approve/reject pending clinics submitted by owners (`GET /clinics/pending`, `PATCH /clinics/{id}/approval`).
   - Create and review medical specializations (`POST /specialization`, `GET /specialization`).

2. **Doctor Clinical Dashboard (`/doctor/dashboard`)**:
   - Patient visit queue with token numbers, appointment types (Physical vs Video), and status.
   - Start (`PATCH /appointment/{id}/start`) and complete (`PATCH /appointment/{id}/end`) physical consultations.
   - Launch and join encrypted 8x8 JaaS video consultations (`/video-call/:appointmentId`).
   - Clinical documentation modal: Write primary diagnoses, symptoms, doctor advice notes (`POST /medical-records`), and draft digital prescriptions with medications and dosages (`POST /prescriptions`).
   - Clinic invitation manager: Accept or reject recruitment offers from clinics (`GET /doctor-clinics/pending`, `PATCH /doctor-clinics/{id}/respond`).
   - Weekly availability scheduler: Configure recurring time slots and clinic associations (`POST /availability`).

3. **Clinic Owner Dashboard (`/clinic/dashboard`)**:
   - Clinic facility manager: View listed clinics and register new health centers (`POST /clinics`).
   - Doctor recruitment: Dispatch employment offers to doctors with custom consultation fees (`POST /doctor-clinics/clinics/{clinicId}/doctors/{doctorId}`).
   - Associated doctors roster: View active and pending doctors affiliated with the clinic.

4. **Patient Portal (`/patient/dashboard`)**:
   - Specialization search & doctor discovery (`GET /doctors/specialization/{id}`).
   - Consultation booking with slot hold mechanism (`POST /appointment/book`).
   - Instant Stripe Checkout redirect for fee payments (`POST /payment/appointment/{id}`).
   - Medical history viewer: Access diagnosis records (`GET /medical-records/patients/{id}`) and digital prescriptions (`GET /prescriptions/patients/{id}`).
   - Doctor reviews & star ratings (`POST /feedback/appointments/{id}`).

5. **Telehealth / Video Call Room (`/video-call/:appointmentId`)**:
   - Connects to 8x8 JaaS via RS256 token generation (`POST /video-consultations/{id}/join`).
   - Embedded interactive video frame with meeting controls and call termination (`POST /video-consultations/{id}/end`).

6. **Public Pages**:
   - **Home (`/`)**: Platform overview, feature highlights, and navigation.
   - **About (`/about`)**: Clinical mission, compliance, and platform architecture.
   - **Contact (`/contact`)**: Support channels and contact inquiry form.
   - **Login (`/login`) & Register (`/register`)**: Authentication with JWT storage and role dispatch.
