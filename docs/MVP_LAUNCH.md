# MVP launch and pilot

Controlled pilot checklist for **Appointment Recovery** before use with real patient data.

## Automated test suite

```bash
npm test
```

| Area | Tests |
|------|--------|
| CSV parsing | Quoted fields, blanks, sample files, invalid fixtures in `test-data/csv/` |
| CSV type detection | Waiting list vs cancellations mis-route guards |
| Matching engine | Unit + **golden fixtures** (`matchingFixtures.test.ts`) |
| Recovery guards | Open slot / recoverable waiting-list statuses |
| Tenancy helpers | `withClinicFilter`, `assertSameClinic` |
| Auth roles | Staff vs clinician for mutations |

## Integration checks (MongoDB)

Requires `.env.local` with `MONGODB_URI`:

```bash
npm run test:integration
```

| Check | What it proves |
|-------|----------------|
| Tenancy | A document in clinic B is not visible under clinic A’s `clinicId` |
| Concurrent recovery | Second assignment to the same slot fails after the first succeeds |

Seed sample CSVs for a clinic:

```bash
npm run seed:pilot -- --slug=your-clinic-slug
```

## Manual CSV import QA

| File | Where | Expected |
|------|--------|----------|
| `public/waiting-list-sample.csv` | Waiting list | Success / partial skips for duplicates |
| `public/cancelled-slots-sample.csv` | Cancellations | Success |
| `test-data/csv/waiting-list-missing.csv` | Waiting list | Row errors, no crash |
| `test-data/csv/cancellations-invalid-duration.csv` | Cancellations | Invalid duration row failed |
| Cancellations file on waiting list | Waiting list | Blocked with clear message |

## End-to-end synthetic workflow

1. Register clinic → `npm run db:sync-indexes`
2. `npm run seed:pilot -- --slug=...`
3. `/matches` → select slot → confirm patient after manual “contact” note
4. Verify `/cancellations` status **recovered**, waiting list **booked**, `recovery_audits` entry in DB

## Pilot with a clinic

Use [PILOT_RUNBOOK.md](./PILOT_RUNBOOK.md). Do not go live until [COMPLIANCE_UK_GDPR.md](./COMPLIANCE_UK_GDPR.md) and [DATA_PROCESSING_AGREEMENT.md](./DATA_PROCESSING_AGREEMENT.md) are agreed with the clinic.

## Security review

See [SECURITY.md](./SECURITY.md). Backups and monitoring: [BACKUPS_AND_MONITORING.md](./BACKUPS_AND_MONITORING.md).

## Launch result

MVP is **pilot-ready** when:

- [ ] `npm test` passes in CI or locally
- [ ] Integration checks pass on staging Atlas
- [ ] Manual workflow completed on synthetic data
- [ ] Backups enabled on Atlas; optional `ERROR_WEBHOOK_URL` configured
- [ ] DPA signed; GDPR checklist reviewed with clinic DPO
- [ ] One supervised pilot week completed