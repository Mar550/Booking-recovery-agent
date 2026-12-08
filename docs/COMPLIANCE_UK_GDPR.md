# UK GDPR and data protection (MVP review)

**Not legal advice.** Use with your Data Protection Officer and legal counsel before live patient data.

## Roles

| Party | Typical role |
|-------|----------------|
| Clinic | **Controller** — decides purposes and means of processing |
| Appointment Recovery operator | **Processor** (when handling patient refs / appointment data on clinic instruction) |

## Lawful basis

Document in the clinic’s privacy notice, e.g.:

- **Legitimate interests** or **public task** (NHS contexts) for filling cancelled capacity
- **Contract** with patients for appointment administration

## Data minimisation

This MVP stores:

- Patient **reference** codes (not necessarily NHS numbers — avoid unless necessary)
- Appointment preferences and slot metadata
- Staff actions in **recovery audit** log

Do **not** store clinical notes, diagnoses, or unnecessary identifiers in CSV imports.

## UK GDPR rights

Clinic must be able to honour access, rectification, erasure, and restriction. Plan:

- Map `patientRef` to source PAS/EMIS record in clinic systems
- Delete or anonymise MongoDB documents when clinic requests erasure (per `clinicId` + `patientRef`)

## Retention

Agree retention with clinic (e.g. import history 90 days, audit log 2 years). Implement TTL indexes later if required.

## International transfers

MongoDB Atlas region — prefer **UK/EU** cluster for UK clinics; record in Records of Processing Activities (ROPA).

## Security (Article 32)

- Encryption in transit (TLS)
- Access control (auth, tenancy)
- Backups — see [BACKUPS_AND_MONITORING.md](./BACKUPS_AND_MONITORING.md)
- Breach process — clinic notifies ICO within 72h if risk to individuals

## DPIA

A **Data Protection Impact Assessment** is recommended when systematically processing waiting lists and patient identifiers at scale.

## Checklist before pilot

- [ ] ROPA updated
- [ ] Privacy notice / patient communication reviewed
- [ ] DPA with processor signed — [DATA_PROCESSING_AGREEMENT.md](./DATA_PROCESSING_AGREEMENT.md)
- [ ] Staff training on manual contact and data handling
- [ ] Sub-processors listed (e.g. MongoDB Atlas, hosting provider)