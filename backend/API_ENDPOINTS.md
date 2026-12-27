# Doctor Appointment System — Complete API Endpoints Specification

## 1. General API Conventions

### Base URL
```
http://localhost:8080
```

### Authentication Header
All protected endpoints require a valid JWT token in the Authorization header:
```http
Authorization: Bearer <accessToken>
```

### Standard API Response Wrapper (`ApiResponseDto<T>`)
Most endpoints return a uniform JSON wrapper:
```json
{
  "massage": "Operation message",
  "data": { ... }
}
```
> **Note**: The JSON key in the codebase is spelled `"massage"` (from `ApiResponseDto.java`).

---

## 2. Authentication & Sessions (`/auth`)

### 2.1 User Registration
* **Endpoint**: `POST /auth/register`
* **Access**: Public
* **Request Body**:
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "Password123!",
  "roles": ["PATIENT"]
}
```
* **Validation**:
  * `password`: At least 8 characters, containing uppercase, lowercase, number, and special character (`@#$%^&+=!`).
  * `roles`: `PATIENT`, `DOCTOR`, `CLINIC_OWNER`, or `ADMIN`.
* **Response `200 OK`**:
```json
{
  "id": 1,
  "email": "jane@example.com"
}
```

---

### 2.2 User Login
* **Endpoint**: `POST /auth/login`
* **Access**: Public
* **Request Body**:
```json
{
  "email": "jane@example.com",
  "password": "Password123!"
}
```
* **Response `200 OK`**:
  * Sets an `HttpOnly` cookie named `refreshToken`.
```json
{
  "id": 1,
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiJ9..."
}
```

---

### 2.3 Refresh Access Token
* **Endpoint**: `POST /auth/refresh`
* **Access**: Public (Requires `refreshToken` cookie)
* **Response `200 OK`**:
```json
{
  "id": 1,
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiJ9..."
}
```

---

## 3. User Profile (`/profile`)

### 3.1 Get All User Profiles
* **Endpoint**: `GET /profile`
* **Access**: `ROLE_ADMIN`
* **Response `200 OK`**:
```json
{
  "massage": "User list found",
  "data": [
    {
      "userProfileId": 1,
      "userId": 2,
      "address": "123 Healthcare Ave",
      "city": "Mumbai",
      "state": "Maharashtra",
      "pincode": "400001",
      "contactNumber": "9876543210",
      "gender": "FEMALE",
      "dateOfBirth": "1995-08-15",
      "userProfileImageName": "avatar1.png"
    }
  ]
}
```

---

### 3.2 Get User Profile by User ID
* **Endpoint**: `GET /profile/{userId}`
* **Access**: Authenticated
* **Response `200 OK`**: Single `UserProfileResponseDto` wrapped in `ApiResponseDto`.

---

### 3.3 Add User Profile Details
* **Endpoint**: `POST /profile`
* **Access**: `ROLE_ADMIN`, `ROLE_PATIENT`, `ROLE_DOCTOR`
* **Request Body**:
```json
{
  "address": "123 Healthcare Ave",
  "city": "Mumbai",
  "state": "Maharashtra",
  "pincode": "400001",
  "contactNumber": "9876543210",
  "gender": "FEMALE",
  "dateOfBirth": "1995-08-15",
  "userProfileImageName": "avatar.png"
}
```
* **Response `200 OK`**:
```json
{
  "massage": "User details added successfully",
  "data": {
    "userProfileId": 1,
    "userId": 2
  }
}
```

---

### 3.4 Update User Profile
* **Endpoint**: `PUT /profile`
* **Access**: Owner of profile only (via `@userProfileSecurity.isOwnerOfUserProfile`)
* **Request Body**: Same fields as profile creation with `userProfileId`.
* **Response `200 OK`**: Updated `UserProfileResponseDto`.

---

### 3.5 Soft Delete User Profile
* **Endpoint**: `DELETE /profile/{userId}`
* **Access**: Owner or `ROLE_ADMIN`
* **Response `200 OK`**: `"Profile deleted successfully."`

---

## 4. Specializations (`/specialization`)

### 4.1 Add Specialization
* **Endpoint**: `POST /specialization`
* **Access**: `ROLE_ADMIN`
* **Request Body**:
```json
{
  "specializationName": "Cardiologist",
  "description": "Heart and cardiovascular system specialist"
}
```
* **Response `200 OK`**: `"Specialization added successfully"`

---

### 4.2 Update Specialization
* **Endpoint**: `PUT /specialization`
* **Access**: `ROLE_ADMIN`
* **Request Body**:
```json
{
  "specializationId": 1,
  "specializationName": "Cardiology",
  "description": "Updated description"
}
```
* **Response `200 OK`**: `"Specialization updated successfully"`

---

### 4.3 Get All Specializations
* **Endpoint**: `GET /specialization`
* **Access**: `ROLE_ADMIN`, `ROLE_PATIENT`, `ROLE_DOCTOR`
* **Response `200 OK`**: List of specializations (`specializationId`, `specializationName`, `description`).

---

### 4.4 Get Specialization by ID
* **Endpoint**: `GET /specialization/{specialization_id}`
* **Access**: `ROLE_ADMIN`, `ROLE_PATIENT`, `ROLE_DOCTOR`

---

## 5. Doctors (`/doctors`)

### 5.1 Register Doctor Details (Multipart Form)
* **Endpoint**: `POST /doctors`
* **Access**: `ROLE_DOCTOR`
* **Content-Type**: `multipart/form-data`
* **Parts**:
  * `doctorCreateRequestDto` (JSON):
```json
{
  "qualificationDegree": "MBBS, MD",
  "specializationId": 1,
  "licenseNumber": "MED-123456",
  "consultationFee": 500.00,
  "practiceStartDate": "2015-06-01",
  "avgConsultationTime": 15,
  "physicalConsultationEnabled": true,
  "videoConsultationEnabled": true
}
```
  * `imageFile` (File): Doctor's profile photograph.
* **Response `200 OK`**:
```json
{
  "massage": "Doctor details added successfully.",
  "data": {
    "doctorId": 1,
    "user_id": 2,
    "name": "Dr. Smith",
    "qualificationDegree": "MBBS, MD",
    "specialization": "Cardiology",
    "licenseNumber": "MED-123456",
    "consultationFee": 500.00
  }
}
```

---

### 5.2 Get Doctor by User ID
* **Endpoint**: `GET /doctors/{user_id}`
* **Access**: `ROLE_PATIENT`, `ROLE_DOCTOR`, `ROLE_ADMIN`
* **Response `200 OK`**: Returns doctor profile details, fees, specialization, consultation modes, and ratings.

---

### 5.3 Get Doctors by Specialization ID
* **Endpoint**: `GET /doctors/specialization/{specialization_id}`
* **Access**: `ROLE_PATIENT`, `ROLE_DOCTOR`, `ROLE_ADMIN`
* **Response `200 OK`**: Returns list of all doctors practicing in that specialization.

---

### 5.4 Update Doctor Details (Multipart Form)
* **Endpoint**: `PUT /doctors`
* **Access**: `ROLE_DOCTOR`
* **Content-Type**: `multipart/form-data`
* **Parts**: `doctorUpdateRequestDto` (JSON) + `imageFile` (File).

---

## 6. Patients (`/patients`)

### 6.1 Register Patient Details
* **Endpoint**: `POST /patients`
* **Access**: `ROLE_PATIENT`
* **Request Body**:
```json
{
  "bloodGroup": "O_POSITIVE",
  "emergencyContactNumber": "9876543210"
}
```
* **Blood Groups**: `A_POSITIVE`, `A_NEGATIVE`, `B_POSITIVE`, `B_NEGATIVE`, `AB_POSITIVE`, `AB_NEGATIVE`, `O_POSITIVE`, `O_NEGATIVE`.
* **Response `200 OK`**:
```json
{
  "massage": "Patient Details added successfully.",
  "data": {
    "patientId": 1,
    "userId": 3
  }
}
```

---

### 6.2 Get Patient by User ID
* **Endpoint**: `GET /patients/{user_id}`
* **Access**: `ROLE_ADMIN`, `ROLE_PATIENT`, `ROLE_DOCTOR`

---

### 6.3 Update Patient Details
* **Endpoint**: `PUT /patients`
* **Access**: `ROLE_PATIENT`
* **Request Body**: `patientUpdateRequestDto` (`bloodGroup`, `emergencyContactNumber`).

---

### 6.4 Get All Patients
* **Endpoint**: `GET /patients`
* **Access**: `ROLE_ADMIN`, `ROLE_DOCTOR`

---

## 7. Clinics (`/clinics`)

### 7.1 Register a Clinic
* **Endpoint**: `POST /clinics`
* **Access**: `ROLE_CLINIC_OWNER`
* **Request Body**:
```json
{
  "name": "Apollo Clinic",
  "description": "Multi-specialty primary health center",
  "address": "45 Park Road",
  "city": "Bengaluru",
  "state": "Karnataka",
  "pincode": "560001",
  "phone": "9876543210",
  "email": "contact@apolloclinic.com"
}
```
* **Response `201 Created`**:
```json
{
  "massage": "Clinic registered successfully. Waiting for Admin approval.",
  "data": {
    "clinicId": 1,
    "name": "Apollo Clinic",
    "approvalStatus": "PENDING"
  }
}
```

---

### 7.2 Get Clinics Owned by Current User
* **Endpoint**: `GET /clinics/my_clinics`
* **Access**: `ROLE_CLINIC_OWNER`
* **Response `200 OK`**: List of clinics owned by the authenticated user.

---

### 7.3 Get Approved Clinics (Public/Search)
* **Endpoint**: `GET /clinics`
* **Access**: `ROLE_PATIENT`, `ROLE_DOCTOR`, `ROLE_CLINIC_OWNER`, `ROLE_ADMIN`
* **Response `200 OK`**: List of active clinics with `approvalStatus = APPROVED`.

---

### 7.4 Get Pending Clinics (Admin Verification)
* **Endpoint**: `GET /clinics/pending`
* **Access**: `ROLE_ADMIN`

---

### 7.5 Approve or Reject Clinic
* **Endpoint**: `PATCH /clinics/{clinicId}/approval`
* **Access**: `ROLE_ADMIN`
* **Query Parameter**: `status` (`APPROVED` or `REJECTED`)
* **Response `200 OK`**: Updated clinic object.

---

### 7.6 Update Clinic Details
* **Endpoint**: `PUT /clinics/{clinicId}`
* **Access**: `ROLE_CLINIC_OWNER` (Validated by `@clinicSecurity.isOwnerOfClinic`)
* **Request Body**: `ClinicUpdateRequestDto`
* **Response `200 OK`**: Updated clinic object.

---

### 7.7 Soft-Delete Clinic
* **Endpoint**: `PATCH /clinics/{clinicId}`
* **Access**: `ROLE_CLINIC_OWNER` (Validated by `@clinicSecurity.isOwnerOfClinic`)
* **Response `200 OK`**: `"Clinic deleted successfully"`

---

## 8. Doctor-Clinic Associations (`/doctor-clinics`)

### 8.1 Clinic Owner Sends Offer to Doctor
* **Endpoint**: `POST /doctor-clinics/clinics/{clinicId}/doctors/{doctorId}`
* **Access**: `ROLE_CLINIC_OWNER` (Owner of clinic)
* **Request Body**:
```json
{
  "consultationFee": 600.00,
  "physicalConsultationEnabled": true
}
```
* **Response `201 Created`**:
```json
{
  "massage": "Doctor association offer sent successfully.",
  "data": {
    "associationId": 1,
    "doctorId": 2,
    "doctorName": "Dr. Smith",
    "clinicId": 1,
    "clinicName": "Apollo Clinic",
    "consultationFee": 600.00,
    "status": "PENDING"
  }
}
```

---

### 8.2 Doctor Views Pending Offers
* **Endpoint**: `GET /doctor-clinics/pending`
* **Access**: `ROLE_DOCTOR`
* **Response `200 OK`**: Returns pending association invitations from clinics.

---

### 8.3 Doctor Accepts or Rejects Offer
* **Endpoint**: `PATCH /doctor-clinics/{associationId}/respond`
* **Access**: `ROLE_DOCTOR` (Target of offer)
* **Request Body**:
```json
{
  "action": "ACCEPT"
}
```
* **Action values**: `ACCEPT`, `REJECT`
* **Response `200 OK`**: Updated status (`ACCEPTED` or `REJECTED`).

---

### 8.4 Clinic Owner Views Active Doctors
* **Endpoint**: `GET /doctor-clinics/clinics/{clinicId}/doctors`
* **Access**: `ROLE_CLINIC_OWNER`

---

### 8.5 Clinic Owner Removes Doctor
* **Endpoint**: `PATCH /doctor-clinics/{associationId}/remove`
* **Access**: `ROLE_CLINIC_OWNER`

---

### 8.6 Doctor Leaves Clinic
* **Endpoint**: `PATCH /doctor-clinics/{associationId}/leave`
* **Access**: `ROLE_DOCTOR`

---

## 9. Doctor Availability (`/availability`)

### 9.1 Add Recurring Availability Slot
* **Endpoint**: `POST /availability`
* **Access**: `ROLE_DOCTOR`
* **Request Body**:
```json
{
  "dayOfWeek": "MONDAY",
  "startTime": "09:00:00",
  "endTime": "13:00:00",
  "clinicId": 1
}
```
* **Days**: `MONDAY`, `TUESDAY`, `WEDNESDAY`, `THURSDAY`, `FRIDAY`, `SATURDAY`, `SUNDAY`.
* **Note**: `clinicId` is optional; null indicates private/virtual practice.
* **Response `200 OK`**:
```json
{
  "massage": "Availability added successfully",
  "data": {
    "doctorAvailabilityId": 10,
    "dayOfWeek": "MONDAY",
    "startTime": "09:00:00",
    "endTime": "13:00:00"
  }
}
```

---

### 9.2 Get All Availabilities for Doctor
* **Endpoint**: `GET /availability/all/{user_id}`
* **Access**: Authenticated

---

### 9.3 Get Availability by ID
* **Endpoint**: `GET /availability/{doctor_availability_id}`
* **Access**: Authenticated

---

### 9.4 Update Availability Slot
* **Endpoint**: `PUT /availability`
* **Access**: Doctor who owns the slot (`@doctorAvailabilitySecurity.isOwnerOfAvailability`)

---

### 9.5 Delete Availability Slot
* **Endpoint**: `DELETE /availability/{doctor_availability_id}`
* **Access**: Slot Owner or `ROLE_ADMIN`

---

## 10. Appointments (`/appointment`)

### 10.1 Book an Appointment (Holds Slot)
* **Endpoint**: `POST /appointment/book`
* **Access**: `ROLE_PATIENT`
* **Request Body**:
```json
{
  "doctorAvailabilityId": 10,
  "appointmentDate": "2026-11-20",
  "appointmentTime": "10:00:00",
  "appointmentType": "PHYSICAL"
}
```
* **Appointment Types**: `PHYSICAL`, `VIDEO`
* **Response `200 OK`**:
```json
{
  "massage": "Appointment booked successfully.",
  "data": {
    "appointmentId": 101,
    "doctorId": 2,
    "doctorName": "Dr. Smith",
    "specialization": "Cardiology",
    "appointmentDate": "2026-11-20",
    "appointmentTime": "10:00:00",
    "tokenNo": 4,
    "appointmentStatus": "PENDING",
    "paymentStatus": "PENDING",
    "appointmentType": "PHYSICAL"
  }
}
```
*(Slot is held for 10 minutes until payment is completed).*

---

### 10.2 Cancel Appointment
* **Endpoint**: `POST /appointment/cancel/{appointmentId}`
* **Access**: Authenticated (Patient or Doctor associated with appointment)
* **Response `200 OK`**:
```json
{
  "massage": "Appointment cancelled successfully. Refund is pending.",
  "data": {
    "appointmentId": 101,
    "status": "CANCELLED"
  }
}
```

---

### 10.3 Get Scheduled Appointments (Doctor's Schedule)
* **Endpoint**: `GET /appointment/scheduled`
* **Access**: `ROLE_DOCTOR` or `ROLE_ADMIN`
* **Query Parameters**:
  * `userId`: Doctor's User ID
  * `clinicId` (Optional): Filter by clinic
  * `date`: `YYYY-MM-DD`
  * `startTime`: `HH:mm:ss`
  * `endTime`: `HH:mm:ss`
* **Response `200 OK`**: List of scheduled appointments with patient details and token numbers.

---

### 10.4 Doctor Starts Physical Consultation
* **Endpoint**: `PATCH /appointment/{appointmentId}/start`
* **Access**: `ROLE_DOCTOR`
* **Response `200 OK`**: Changes status to `IN_PROGRESS`.

---

### 10.5 Doctor Ends Physical Consultation
* **Endpoint**: `PATCH /appointment/{appointmentId}/end`
* **Access**: `ROLE_DOCTOR`
* **Response `200 OK`**: Changes status to `COMPLETED`.

---

## 11. Payments & Refunds (`/payment`)

### 11.1 Initiate Stripe Checkout Session
* **Endpoint**: `POST /payment/appointment/{appointmentId}`
* **Access**: Authenticated Patient
* **Response `200 OK`**:
```json
{
  "sessionUrl": "https://checkout.stripe.com/c/pay/cs_test_a1b2c3d4..."
}
```
*(Redirect user to `sessionUrl` to complete credit/debit card checkout).*

---

### 11.2 Stripe Webhook (Payment Capture)
* **Endpoint**: `POST /payment/webhook`
* **Access**: Public (Verified via Stripe HMAC Signature)
* **Header**: `Stripe-Signature: t=...,v1=...`
* **Payload**: Stripe Raw Event payload
* **Response `204 No Content`**

---

### 11.3 Process Appointment Refund
* **Endpoint**: `POST /payment/appointment/refund/{appointmentId}`
* **Access**: Authenticated
* **Response `200 OK`**:
```json
{
  "massage": "Refund processed successfully.",
  "data": {
    "refundId": 5,
    "appointmentId": 101,
    "refundAmount": 500.00,
    "refundStatus": "SUCCESS"
  }
}
```

---

## 12. Video Consultations & Telehealth (`/video-consultations`)

### 12.1 Get Meeting Room Details
* **Endpoint**: `GET /video-consultations/{appointmentId}`
* **Access**: Authenticated Doctor or Patient
* **Response `200 OK`**:
```json
{
  "massage": "Video consultation details retrieved successfully",
  "data": {
    "appointmentId": 101,
    "meetingRoomId": "8f395d2c-3df4-464a-9fd2-3f1ab4422fca",
    "status": "NOT_STARTED",
    "startedAt": null,
    "endedAt": null
  }
}
```

---

### 12.2 Join Consultation (Generates 8x8 JaaS JWT Token)
* **Endpoint**: `POST /video-consultations/{appointmentId}/join`
* **Access**: Authenticated Doctor or Patient
* **Response `200 OK`**:
```json
{
  "massage": "Consultation joined successfully",
  "data": {
    "appointmentId": 101,
    "meetingRoomId": "8f395d2c-3df4-464a-9fd2-3f1ab4422fca",
    "meetingUrl": "https://8x8.vc/vpaas-magic-cookie-.../8f395d2c-3df4-464a-9fd2-3f1ab4422fca",
    "token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
    "status": "IN_PROGRESS",
    "appointmentDate": "2026-11-20",
    "appointmentTime": "10:00:00",
    "startedAt": "2026-11-20T10:02:15"
  }
}
```

---

### 12.3 End Video Consultation
* **Endpoint**: `POST /video-consultations/{appointmentId}/end`
* **Access**: `ROLE_DOCTOR`
* **Response `200 OK`**: Changes consultation status to `COMPLETED` and records `endedAt`.

---

## 13. Medical Records (`/medical-records`)

### 13.1 Create Medical Record for Appointment
* **Endpoint**: `POST /medical-records/appointments/{appointmentId}`
* **Access**: `ROLE_DOCTOR`
* **Request Body**:
```json
{
  "diagnosis": "Acute Bronchitis",
  "symptoms": "Persistent dry cough, mild fever, throat irritation",
  "notes": "Patient advised rest and increased hydration."
}
```
* **Response `201 Created`**:
```json
{
  "massage": "Medical record created successfully",
  "data": {
    "recordId": 15,
    "appointmentId": 101,
    "diagnosis": "Acute Bronchitis",
    "symptoms": "Persistent dry cough, mild fever, throat irritation",
    "notes": "Patient advised rest and increased hydration.",
    "createdAt": "2026-11-20T10:20:00"
  }
}
```

---

### 13.2 Update Medical Record
* **Endpoint**: `PUT /medical-records/{recordId}`
* **Access**: `ROLE_DOCTOR` (Doctor who created record)

---

### 13.3 Get Medical Record by ID
* **Endpoint**: `GET /medical-records/{recordId}`
* **Access**: `ROLE_PATIENT`, `ROLE_DOCTOR`, `ROLE_ADMIN`

---

### 13.4 Get All Medical Records for a Patient
* **Endpoint**: `GET /medical-records/patients/{patientId}`
* **Access**: `ROLE_PATIENT`, `ROLE_DOCTOR`, `ROLE_ADMIN`

---

## 14. Prescriptions (`/prescriptions`)

### 14.1 Create Prescription for Medical Record
* **Endpoint**: `POST /prescriptions/medical-records/{recordId}`
* **Access**: `ROLE_DOCTOR`
* **Request Body**:
```json
{
  "notes": "Take medicines after food with water.",
  "medicines": [
    {
      "medicineName": "Amoxicillin 500mg",
      "medicineType": "TABLET",
      "dosage": "1 tablet",
      "doseUnit": "TABLET",
      "foodInstruction": "AFTER_FOOD",
      "durationInDays": 5,
      "instructions": "Twice daily morning and night"
    }
  ]
}
```
* **Medicine Types**: `TABLET`, `CAPSULE`, `SYRUP`, `INJECTION`, `DROPS`, `OINTMENT`, `INHALER`, `OTHER`.
* **Dose Units**: `MG`, `ML`, `TABLET`, `CAPSULE`, `DROPS`, `PUFF`.
* **Food Instructions**: `BEFORE_FOOD`, `AFTER_FOOD`, `WITH_FOOD`, `EMPTY_STOMACH`.
* **Response `201 Created`**:
```json
{
  "massage": "Prescription created successfully",
  "data": {
    "prescriptionId": 25,
    "medicalRecordId": 15,
    "notes": "Take medicines after food with water.",
    "medicines": [
      {
        "id": 1,
        "medicineName": "Amoxicillin 500mg",
        "medicineType": "TABLET",
        "dosage": "1 tablet",
        "doseUnit": "TABLET",
        "foodInstruction": "AFTER_FOOD",
        "durationInDays": 5,
        "instructions": "Twice daily morning and night"
      }
    ]
  }
}
```

---

### 14.2 Update Prescription
* **Endpoint**: `PUT /prescriptions/{prescriptionId}`
* **Access**: `ROLE_DOCTOR` (Prescribing doctor)

---

### 14.3 Delete (Soft-Delete) Prescription
* **Endpoint**: `DELETE /prescriptions/{prescriptionId}`
* **Access**: `ROLE_DOCTOR`

---

### 14.4 Get Prescription by ID
* **Endpoint**: `GET /prescriptions/{prescriptionId}`
* **Access**: `ROLE_PATIENT`, `ROLE_DOCTOR`, `ROLE_ADMIN`

---

### 14.5 Get Prescriptions for Patient
* **Endpoint**: `GET /prescriptions/patients/{patientId}`
* **Access**: `ROLE_PATIENT`, `ROLE_DOCTOR`, `ROLE_ADMIN`

---

### 14.6 Get All Prescriptions (System-wide)
* **Endpoint**: `GET /prescriptions`
* **Access**: `ROLE_ADMIN`

---

## 15. Feedback & Ratings (`/feedback`)

### 15.1 Submit Feedback for Completed Appointment
* **Endpoint**: `POST /feedback/appointments/{appointmentId}`
* **Access**: `ROLE_PATIENT`
* **Request Body**:
```json
{
  "rating": 5,
  "comment": "Dr. Smith was very attentive and helpful!"
}
```
* **Response `200 OK`**:
```json
{
  "massage": "Feedback submitted successfully",
  "data": {
    "feedbackId": 12,
    "appointmentId": 101,
    "rating": 5,
    "comment": "Dr. Smith was very attentive and helpful!",
    "createdAt": "2026-11-20T11:00:00"
  }
}
```

---

### 15.2 Update Feedback
* **Endpoint**: `PUT /feedback/{feedbackId}`
* **Access**: `ROLE_PATIENT` (Feedback author)

---

### 15.3 Delete Feedback
* **Endpoint**: `DELETE /feedback/{feedbackId}`
* **Access**: `ROLE_PATIENT` (Feedback author)

---

### 15.4 Get Doctor Reviews
* **Endpoint**: `GET /feedback/doctors/{doctorId}`
* **Access**: Public / Authenticated

---

### 15.5 Get Doctor Average Rating
* **Endpoint**: `GET /feedback/doctors/{doctorId}/rating`
* **Access**: Public / Authenticated
* **Response `200 OK`**:
```json
{
  "massage": "Doctor average rating fetched successfully",
  "data": 4.85
}
```
