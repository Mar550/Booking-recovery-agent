import "server-only";

type ReportContext = {
  area: string;
  clinicId?: string;
  userId?: string;
  extra?: Record<string, unknown>;
};

/**
 * Structured server-side error reporting. Logs locally and optionally POSTs to
 * ERROR_WEBHOOK_URL (Slack-compatible JSON or custom endpoint).
 */
export async function reportServerError(
  error: unknown,
  context: ReportContext,
): Promise<void> {
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;
  const payload = {
    level: "error",
    message,
    stack,
    area: context.area,
    clinicId: context.clinicId,
    userId: context.userId,
    extra: context.extra,
    at: new Date().toISOString(),
    service: "appointment-recovery",
  };

  console.error(JSON.stringify(payload));

  const webhook = process.env.ERROR_WEBHOOK_URL?.trim();
  if (!webhook) return;

  try {
    await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });
  } catch (webhookError) {
    console.error(
      JSON.stringify({
        level: "error",
        message: "Failed to deliver error webhook",
        detail: String(webhookError),
      }),
    );
  }
}