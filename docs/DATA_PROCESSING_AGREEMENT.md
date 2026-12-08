# Data processing agreement (template outline)

Use as a starting point for a contract between the **Clinic (Controller)** and the **Service Provider (Processor)** under UK GDPR Article 28.

## 1. Subject matter

Processing of appointment cancellation, waiting-list, and recovery workflow data to fill cancelled clinical capacity.

## 2. Duration

Term of the pilot / subscription agreement.

## 3. Nature and purpose

Storage, matching, audit logging, and staff-triggered recovery assignment. **No automated patient contact** in MVP.

## 4. Types of personal data

- Patient reference identifiers
- Appointment dates, locations, types
- Staff user names/emails (system users)

## 5. Categories of data subjects

Patients and clinic staff.

## 6. Processor obligations

- Process only on documented instructions from Controller
- Confidentiality of personnel
- Security measures per [SECURITY.md](./SECURITY.md)
- Sub-processor list and notice (Atlas, hosting)
- Assist with data subject requests and DPIAs
- Delete or return data at end of contract (export + `mongodump` assistance)

## 7. Controller obligations

- Lawful basis and privacy notices
- Accurate uploads; no unlawful special category data in CSVs
- Supervise staff use

## 8. Breach notification

Processor notifies Controller without undue delay after becoming aware of a personal data breach.

## 9. Audits

Controller may request evidence of security controls; scheduled review after pilot.

## 10. Signatures

| Controller (Clinic) | Processor |
|---------------------|-----------|
| Name, title, date   | Name, title, date |