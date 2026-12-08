# Backups and error monitoring

## MongoDB Atlas backups

1. Enable **Cloud Backup** (or M10+ continuous backup) on the production cluster.
2. Set **retention** to match clinic policy (often 7–35 days).
3. Document **restore drill**: Atlas → Backup → Restore to a new cluster quarterly.

Point-in-time export (optional, staging):

```bash
# Requires Database Tools: https://www.mongodb.com/try/download/database-tools
mongodump --uri="$MONGODB_URI" --out=./backups/$(date +%Y%m%d)
```

Store dumps encrypted; delete when no longer needed.

## Application monitoring

### Structured logs

Server errors call `reportServerError()` — JSON lines on stdout (capture in Vercel/host logs).

### Optional webhook

In `.env.local` or production secrets:

```env
ERROR_WEBHOOK_URL=https://hooks.slack.com/services/...
```

Payload fields: `message`, `area`, `clinicId`, `userId`, `at`. Avoid attaching full CSV or patient notes.

### Future

- Sentry / Datadog via same hook pattern
- Uptime check on `/login` (200)

## Alerts to configure

| Signal | Action |
|--------|--------|
| Spike in `recovery.confirm` errors | Review match/assignment failures |
| Import `failed` status | Fix source CSV |
| Atlas disk / connection alerts | Scale or fix pool |