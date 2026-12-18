# Biodiagnostics Patient Portal — Firestore Security Specification

## 1. Data Invariants
1. **Strict PII & Medical Record Isolation**: Every patient profile (`/patients/{userId}`), clinical lab report (`/patients/{userId}/reports/{reportId}`), and appointment (`/patients/{userId}/appointments/{bookingRef}`) may only be accessed by the authenticated, email-verified user whose `request.auth.uid == userId`.
2. **No Directory Enumeration**: Listing `/patients` is unconditionally denied (`allow list: if false`). Subcollection `allow list` rules strictly verify `resource.data.ownerUid == request.auth.uid` without calling `get()` or `exists()`.
3. **Master Gate**: Creating or getting any subcollection document (`reports` or `appointments`) requires the parent `/patients/{userId}` document to exist and belong to `request.auth.uid`.
4. **Immutable Clinical Reports**: Once stored, a `PatientLabReport` document cannot be updated or deleted from the client SDK.
5. **Terminal State Locking on Appointments**: Once a `PatientAppointment` transitions from `'Scheduled'` to `'Cancelled'`, no further mutations are permitted.
6. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time`; `createdAt`, `uid`, `email`, `patientCode`, `ownerUid`, and `bookingRef` are immutable after creation.
7. **Notification Preference Integrity**: Report-ready alert subscriptions live exclusively at `/patients/{userId}/preferences/notifications`, enforce channel allowlist (`'email' | 'sms' | 'both'`), require valid destination contact details whenever `enabled == true`, and forbid listing or deleting.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Fail with PERMISSION_DENIED)
1. **Cross-Tenant Profile Read**: User A calls `get('/patients/userB')`.
2. **Directory Scraping**: Authenticated User A calls `list('/patients')` or `list('/patients/userA/preferences')`.
3. **Unverified Email Write**: User with `email_verified: false` tries to create `/patients/{uid}` or `/patients/{uid}/preferences/notifications`.
4. **Identity Spoofing on Create**: User A writes `{ uid: 'userB', ... }` into `/patients/userA` or `{ ownerUid: 'userB', ... }` into `/patients/userA/preferences/notifications`.
5. **Shadow / Ghost Field Injection**: User A updates `/patients/userA` with `{ phone: '9841227865', isAdmin: true, updatedAt: serverTimestamp() }`, or injects an extra key into `/patients/userA/preferences/notifications`.
6. **Immutable Field Tampering**: User A tries to update `email`, `patientCode`, or `createdAt` on `/patients/userA`, or `ownerUid` / `createdAt` on `/patients/userA/preferences/notifications`.
7. **Orphaned Subcollection Write (Master Gate Bypass)**: User A creates `/patients/userA/reports/BDL-2026-1042` or `/patients/userA/preferences/notifications` before `/patients/userA` exists.
8. **ID Poisoning & Arbitrary Preference Docs**: User A attempts to write to `/patients/userA/reports/<1500-char-invalid-id>` or `/patients/userA/preferences/arbitrary_doc`.
9. **Client Timestamp Forgery**: User A creates `/patients/userA/appointments/BDL-2026-4412` or `/patients/userA/preferences/notifications` with client-supplied `createdAt` instead of `request.time`.
10. **Array Overflow / Unbounded Biomarkers**: User A writes a report with `biomarkers: []` or `biomarkers.length > 25` or invalid biomarker map shape.
11. **Clinical Report Tampering & Invalid Notification Channel/Contact**: User A attempts to `update`/`delete` a report, or enables notifications with `channel: 'whatsapp'` or `channel: 'sms', phone: ''`.
12. **Terminal State Re-Opening & Value Poisoning**: User A tries to change a `'Cancelled'` appointment back to `'Scheduled'`, or passes `{ status: true }` or `{ enabled: 'yes' }` (wrong type) on an allowed update key.
