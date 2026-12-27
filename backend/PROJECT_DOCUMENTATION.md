# Doctor Appointment & Clinic Management System — Comprehensive Documentation

## 1. Executive Summary

The **Doctor Appointment & Clinic Management System** is a Spring Boot 4.x (Java 21) backend solution engineered to manage healthcare workflows. The system integrates:
- **Patients**: Search doctors/clinics, book physical visits or telehealth consultations, submit payments, access medical records, prescriptions, and leave doctor reviews.
- **Doctors**: Manage multi-clinic practice associations, configure weekly recurring availability slots, conduct physical visits and video consultations, write diagnostic records, and issue digital prescriptions.
- **Clinics & Clinic Owners**: Onboard clinics, manage clinic facilities, recruit doctors, and manage affiliated doctors with clinic-specific consultation fees.
- **Administrators**: Review and approve new clinics, manage medical specializations, view global platform statistics, and enforce access controls.
- **External Integrations**:
  - **Stripe**: Handles checkout sessions, secure payments via webhooks, and automated cancellations/refunds.
  - **8x8 JaaS (Jitsi as a Service)**: Generates secure, RS256-signed meeting rooms and JWTs for telehealth sessions.
  - **Google OAuth2**: Single sign-on authentication.

---

## 2. System Architecture & Tech Stack

### 2.1 Technology Stack
| Layer | Technologies |
| :--- | :--- |
| **Language / Runtime** | Java 21 (LTS) |
| **Framework** | Spring Boot 4.1.1 (Spring MVC, Spring Data JPA, Spring Security, Spring Validation, Spring Scheduling) |
| **Security & Auth** | Spring Security 6+, JJWT 0.12.6, Auth0 Java JWT 4.5.0, Google OAuth2 Client, BCrypt |
| **Database** | MySQL 8.x, Hibernate 6.x |
| **Payment Gateway** | Stripe Java SDK 33.4.2 |
| **Video Telehealth** | 8x8 JaaS (Jitsi as a Service) RS256 Signed JWT Tokens |
| **Data Mapping** | ModelMapper 3.2.0, Lombok |
| **Build & Deployment** | Apache Maven, Docker-ready |

### 2.2 System Architecture Diagram

```
 +-----------------------------------------------------------------------------------+
 |                                   CLIENT LAYER                                    |
 |             Web Frontend (React JS) / Mobile Client / Admin Portal                |
 +-----------------------------------------------------------------------------------+
                                   | (HTTPS / REST)
                                   v
 +-----------------------------------------------------------------------------------+
 |                          SPRING BOOT GATEWAY & SECURITY                           |
 |  - JwtFilter (Extracts Bearer Token & refreshes via HttpOnly Cookie)              |
 |  - WebSecurityConfig (Stateless, CORS, Public vs Protected route matching)        |
 |  - Custom SpEL Security Evaluators (@appointmentSecurity, @clinicSecurity, etc.)  |
 +-----------------------------------------------------------------------------------+
                                   |
         +-------------------------+-------------------------+
         |                         |                         |
         v                         v                         v
 +------------------+     +------------------+     +-------------------+
 |   Controllers    |     | Scheduled Worker |     |   OAuth2 Handler  |
 |  (14 REST APIS)  |     | (Release Holds)  |     |   (Google Login)  |
 +------------------+     +------------------+     +-------------------+
         |                         |                         |
         v                         v                         v
 +-----------------------------------------------------------------------------------+
 |                                  SERVICE LAYER                                    |
 |  AppointmentService, StripePaymentService, JaasJwtService, ClinicService, etc.    |
 +-----------------------------------------------------------------------------------+
         |                                                   |
         v                                                   v
 +------------------+                             +--------------------+
 | Spring Data JPA  |                             | External Gateways  |
 |  & Repositories  |                             |  - Stripe API      |
 +------------------+                             |  - JaaS Video API  |
         |                                        +--------------------+
         v
 +------------------+
 |   MySQL 8.x DB   |
 +------------------+
```

---

## 3. Security, Roles & Authorization Model

### 3.1 User Roles (`com.gulshan.doctor.appointment.Entity.Enums.Roles`)
1. `ROLE_ADMIN`: Platform-wide administrative authority. Approves clinics, manages specializations, and monitors data.
2. `ROLE_CLINIC_OWNER`: Registers clinics, manages clinic details, sends employment offers to doctors, and manages associations.
3. `ROLE_DOCTOR`: Configures availability, accepts clinic offers, starts/ends consultations, drafts diagnostic records and prescriptions.
4. `ROLE_PATIENT`: Books visits, executes payments, attends video/physical appointments, downloads records/prescriptions, and rates doctors.

### 3.2 Custom Expression-Based Security (SpEL)
In addition to role-based annotations (`@Secured`), fine-grained resource security components in `com.gulshan.doctor.appointment.Utils` verify runtime ownership:
- `@appointmentSecurity.canCurrentUserAccess(userId)`: Prevents users from querying appointments belonging to other users.
- `@clinicSecurity.isOwnerOfClinic(clinicId)`: Restricts clinic modifications to the verified clinic creator.
- `@doctorClinicSecurity.isClinicOwner(clinicId)`: Ensures only the true clinic owner can issue doctor recruitment offers.
- `@doctorClinicSecurity.isOfferReceivedByLoggedInDoctor(associationId)`: Restricts accepting/rejecting association requests to the invited doctor.
- `@doctorAvailabilitySecurity.isOwnerOfAvailability(dto)`: Verifies that doctor availability slot changes belong to the authenticated doctor.
- `@userProfileSecurity.isOwnerOfUserProfile(dto)`: Restricts profile modifications to the resource owner.

---

## 4. Database Schema & Domain Model

```
       +--------------------+          1:1          +--------------------+
       |       Users        | <-------------------> |    UserProfile     |
       +--------------------+                       +--------------------+
             |            |
     1:1     |            | 1:1
             v            v
      +------------+  +------------+
      |  Patient   |  |   Doctor   |
      +------------+  +------------+
             |              |
             |              | *:*
             |              v
             |        +--------------------+          *:1          +--------------------+
             |        |    DoctorClinic    | <-------------------> |       Clinic       |
             |        +--------------------+                       +--------------------+
             |              |
             |              | 1:*
             |              v
             |        +--------------------+
             |        | DoctorAvailability |
             |        +--------------------+
             |              |
             | *            | 1
             +-------+------+
                     |
                     v
             +--------------------+
             |    Appointment     |
             +--------------------+
               |        |       |
          1:1  |   1:1  |       | 1:1
               v        v       v
         +---------+ +------+ +-------------------+
         | Payment | |Feedback| VideoConsultation |
         +---------+ +------+ +-------------------+
               |
          1:1  |
               v
         +---------+
         | Refund  |
         +---------+
               |
          1:1  v (from Appointment)
         +--------------------+
         |   MedicalRecord    |
         +--------------------+
               | 1:1
               v
         +--------------------+
         |    Prescription    |
         +--------------------+
               | 1:*
               v
         +--------------------+
         |PrescriptionMedicine|
         +--------------------+
```

### 4.1 Key Entities & Relationships
1. **User**: The root authentication identity. Stores email, hashed password, roles, and links to `Doctor`, `Patient`, or `Clinic` ownership.
2. **Doctor**: Stores professional metadata: `qualificationDegree`, `licenseNumber`, `consultationFee`, `avgConsultationTime`, `physicalConsultationEnabled`, `videoConsultationEnabled`.
3. **Clinic**: Represents a physical healthcare clinic. Tied to an `owner` (User). Must have `approvalStatus = APPROVED` to operate.
4. **DoctorClinic**: Associates a Doctor with a Clinic, storing `consultationFee`, `associationStatus` (`PENDING`, `ACCEPTED`, `REJECTED`, `REMOVED`), and `physicalConsultationEnabled`.
5. **DoctorAvailability**: Recurring schedule defined by `dayOfWeek`, `startTime`, `endTime`, optionally linked to a specific `clinic`.
6. **Appointment**: Centerpiece entity. Tracks `appointmentDate`, `appointmentTime`, `tokenNo`, `appointmentStatus` (`PENDING`, `CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`), `paymentStatus`, `holdExpiresAt`, and `appointmentType` (`PHYSICAL`, `VIDEO`).
7. **Payment & Refund**: Records Stripe `paymentIntentId`, `paymentSessionId`, amount paid, and tracks refund statuses upon appointment cancellation.
8. **VideoConsultation**: Generates a unique 36-character `meetingRoomId`, track session start/end timestamps, and manages telehealth states.
9. **MedicalRecord & Prescription**: Captures clinical diagnoses, symptoms, doctor notes, and prescribed medications (`doseUnit`, `foodInstruction`, `medicineType`, `durationInDays`).

---

## 5. Core Business Workflows

### 5.1 Booking with Temporary Slot Hold & Concurrency Control
1. **Patient initiates booking**: Invokes `POST /appointment/book`.
2. **Hold Reservation**: The system assigns a 10-minute hold window (`holdExpiresAt = now + 10 mins`) with status `PENDING` and payment status `PENDING`.
3. **Stripe Checkout**: The patient initiates payment via `POST /payment/appointment/{appointmentId}` to get a Stripe Checkout session URL.
4. **Successful Payment**: Stripe posts a `checkout.session.completed` webhook to `POST /payment/webhook`. The system marks the appointment as `CONFIRMED` and `PAID`.
5. **Hold Timeout**: If the patient fails to pay within 10 minutes, `AppointmentSchedulerService` runs every 60 seconds (`@Scheduled(fixedDelay = 60000)`) and releases all expired holds.

### 5.2 Clinic Onboarding & Doctor Association
1. **Clinic Registration**: Clinic Owner registers via `POST /clinics`. Clinic enters `PENDING` approval.
2. **Admin Approval**: Admin reviews and approves the clinic via `PATCH /clinics/{clinicId}/approval?status=APPROVED`.
3. **Doctor Invitation**: Clinic Owner sends an offer to a doctor via `POST /doctor-clinics/clinics/{clinicId}/doctors/{doctorId}` specifying a clinic consultation fee.
4. **Doctor Response**: Doctor reviews incoming offers at `GET /doctor-clinics/pending` and accepts/rejects via `PATCH /doctor-clinics/{associationId}/respond`.

### 5.3 Video Consultation with 8x8 JaaS
1. When an appointment of type `VIDEO` is confirmed, a `VideoConsultation` record is created with a unique UUID meeting room ID.
2. Either participant (Patient or Doctor) calls `POST /video-consultations/{appointmentId}/join`.
3. `JaasJwtService` constructs an RS256 private-key-signed JWT containing user claims, doctor privileges (moderator), and room name.
4. The client initializes the 8x8 JaaS web SDK using the returned `meetingUrl` and signed `token`.
5. The doctor ends the call via `POST /video-consultations/{appointmentId}/end`.

---

## 6. Configuration & Environment Variables

Create an `application.properties` / `.env` file with the following variables:

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/doctor_appointment_system
spring.datasource.username=root
spring.datasource.password=${DB_PASSWORD}

# Application & Security
deploy.env=development
frontEndUrl=http://localhost:3000
jwt.secret=${JWT_SECRET}

# File Upload Storage
project.images=D:/doctor-appointment/images

# Stripe Integration
stripe_secrets=sk_test_...
webhook_secrets=whsec_...

# 8x8 JaaS (Jitsi as a Service) Video Integration
JAAS_APP_ID=vpaas-magic-cookie-...
JAAS_API_KEY_ID=vpaas-magic-cookie-.../...
JAAS_PRIVATE_KEY_PATH=D:/doctor-appointment/secrets/jaas_private_key.pk8

# Google OAuth2
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

---

## 7. Running & Testing the Application

### 7.1 Build and Run
```bash
# Build package using Maven wrapper
./mvnw clean package -DskipTests

# Run the Spring Boot application
./mvnw spring-boot:run
```
The application starts at `http://localhost:8080`.
All authenticated requests must include the header:
```
Authorization: Bearer <accessToken>
```
