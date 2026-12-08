# Appointment Recovery — data model

MongoDB database: `appointment-recovery` (Atlas).

## Entity relationship overview

```mermaid
erDiagram
  Clinic ||--o{ User : employs
  Clinic ||--o{ Patient : owns
  Clinic ||--o{ WaitingListEntry : owns
  Clinic ||--o{ Appointment : owns
  Clinic ||--o{ Match : owns
  Clinic ||--o{ ImportHistory : owns
  Patient ||--o{ WaitingListEntry : ""
  Patient ||--o{ Appointment : ""
  WaitingListEntry ||--o{ Match : ""
  Match |o--o| Appointment : books
  User ||--o{ Appointment : clinician
  User ||--o{ Match : proposedClinician
  User ||--o{ ImportHistory : initiates
```

## Tenancy & access control

| Rule | Implementation |
|------|----------------|
| Every clinic-owned row has `clinicId` | Required on User, Patient, WaitingListEntry, Appointment, Match, ImportHistory |
| Clinic cannot see other clinics | All queries use `forClinic()` / `withClinicFilter()` with session `clinicId` |
| Root tenant | `Clinic` has no `clinicId` (it is the tenant root) |

Application code must **never** trust `clinicId` from the request body alone—load it from the authenticated user record.

## Pseudonymous patient references

| Layer | Identifier | Contains PII? |
|-------|------------|----------------|
| `patients` | `_id`, `patientRef` (UUID) | `pii.*` only on Patient |
| Waiting list, matches, appointments | `patientId`, denormalized `patientRef` | No names/email/phone |
| APIs & audit logs | prefer `patientRef` | No PII |

`contactFingerprint` supports deduplication on import without indexing raw email/phone.

## Duplicate booking prevention

Partial **unique** indexes on `appointments` (see `Appointment.ts`) block:

1. Two **active** appointments for the same **clinician** at the same `slotStart`.
2. Two **active** appointments for the same **patient** at the same `slotStart`.

Active statuses: `tentative`, `scheduled`, `confirmed`, `checked_in`.

Cancelled / completed rows do not consume the slot. `bookingKey` enforces idempotent recovery/import upserts.

## Collections summary

| Collection | Purpose |
|------------|---------|
| `clinics` | Tenant settings, timezone, slug |
| `users` | Staff/clinicians scoped by `clinicId` |
| `patients` | Canonical PII + opaque `patientRef` |
| `waiting_list_entries` | Queue position and service demand |
| `appointments` | Booked slots |
| `matches` | Proposed slot ↔ waiting entry pairings |
| `import_histories` | CSV/API import audit trail |

## Index reference

See `src/models/*.ts` for the authoritative index definitions. Call `registerModelsAndIndexes()` after deploy to sync indexes with Atlas.

## Apply indexes locally

```bash
npx tsx scripts/sync-indexes.ts
```

Requires `MONGODB_URI` in `.env.local`.