# Clinic pilot runbook

## Before day one

1. **Staging environment** — separate Atlas cluster from production; unique `AUTH_SECRET`.
2. **Accounts** — one `admin`, one `staff`, optional `clinician` (read-only mutations).
3. **Training** — 30 min walkthrough: waiting list import, cancellations import, matches, manual patient contact, confirm recovery.
4. **Data** — start with **synthetic** patient references; switch to de-identified or live refs only after DPA is signed.

## Week 1 — supervised

| Day | Activity |
|-----|----------|
| 1 | Import waiting list + cancellations; review match reasons with staff |
| 2–4 | Process real cancellations; staff call patients; confirm in app |
| 5 | Review audit log (`recovery_audits`), error logs, import history |

## Escalation

- **Import failures** — use Import History row errors; re-export CSV from source system.
- **Wrong match** — do not confirm; adjust waiting-list preferences or skip patient.
- **Double booking** — system should reject second confirmation on same slot; report if not.

## Exit criteria

- ≥ 3 successful recoveries documented in audit log
- No cross-clinic data seen in UAT
- Staff comfortable with manual contact step
- Clinic sign-off to continue or scale