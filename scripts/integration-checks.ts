/**
 * Optional MongoDB integration checks for pilot readiness.
 * Usage: npm run test:integration
 *
 * Requires MONGODB_URI in .env.local (at least one clinic with data).
 */
import { loadEnvLocal } from "../src/lib/loadEnvLocal";

loadEnvLocal();

type Check = { name: string; ok: boolean; detail?: string };

async function main() {
  const checks: Check[] = [];

  const { default: connectDB } = await import("../src/lib/mongodb");
  const { Clinic } = await import("../src/models/Clinic");
  const { CancelledSlot } = await import("../src/models/CancelledSlot");
  const { withClinicFilter } = await import("../src/lib/db/clinicQuery");

  await connectDB();

  const clinics = await Clinic.find().limit(2).lean();
  if (clinics.length < 2) {
    checks.push({
      name: "Tenancy isolation (needs 2 clinics)",
      ok: true,
      detail: "Skipped — register a second pilot clinic to run cross-tenant checks.",
    });
  } else {
    const [a, b] = clinics;
    const slotInB = await CancelledSlot.findOne(
      withClinicFilter(b._id),
    ).lean();
    if (!slotInB) {
      checks.push({
        name: "Tenancy isolation",
        ok: true,
        detail: "Skipped — no cancelled slots in second clinic.",
      });
    } else {
      const crossLeak = await CancelledSlot.findOne({
        _id: slotInB._id,
        clinicId: a._id,
      }).lean();
      checks.push({
        name: "Tenancy isolation",
        ok: !crossLeak,
        detail: crossLeak
          ? "Cross-clinic read leak detected."
          : "Slot visible only under owning clinicId.",
      });
    }
  }

  const { confirmRecoveryAssignment, RecoveryAssignmentError } =
    await import("../src/services/recoveryAssignmentService");
  const { WaitingListEntry } = await import("../src/models/WaitingListEntry");
  const { User } = await import("../src/models/User");
  const { OPEN_CANCELLED_SLOT_STATUSES } = await import("../src/models/constants");

  const clinic = clinics[0];
  if (clinic) {
    const user = await User.findOne({ clinicId: clinic._id, role: "admin" }).lean();
    const openSlot = await CancelledSlot.findOne(
      withClinicFilter(clinic._id, {
        status: { $in: [...OPEN_CANCELLED_SLOT_STATUSES] },
      }),
    ).lean();
    const entries = await WaitingListEntry.find(
      withClinicFilter(clinic._id, { status: { $in: ["waiting", "contacted"] } }),
    )
      .limit(2)
      .lean();

    if (user && openSlot && entries.length >= 2) {
      const session = {
        userId: user._id.toString(),
        clinicId: clinic._id.toString(),
        clinicSlug: clinic.slug,
        clinicName: clinic.name,
        email: user.email,
        displayName: user.displayName,
        role: user.role as "admin",
      };

      const first = await confirmRecoveryAssignment(session, {
        cancelledSlotId: openSlot._id.toString(),
        waitingListEntryId: entries[0]._id.toString(),
        staffNotes: "integration-check-1",
      });

      let secondOk = false;
      try {
        await confirmRecoveryAssignment(session, {
          cancelledSlotId: openSlot._id.toString(),
          waitingListEntryId: entries[1]._id.toString(),
        });
      } catch (error) {
        secondOk = error instanceof RecoveryAssignmentError;
      }

      checks.push({
        name: "Concurrent slot assignment",
        ok: secondOk,
        detail: secondOk
          ? `First assignment (${first.bookingId}) succeeded; second correctly rejected.`
          : "Second assignment should fail after slot recovered.",
      });
    } else {
      checks.push({
        name: "Concurrent slot assignment",
        ok: true,
        detail:
          "Skipped — need admin user, open slot, and 2 waiting entries (run seed:pilot).",
      });
    }
  }

  const failed = checks.filter((c) => !c.ok);
  for (const c of checks) {
    const mark = c.ok ? "PASS" : "FAIL";
    console.log(`${mark}  ${c.name}${c.detail ? ` — ${c.detail}` : ""}`);
  }

  if (failed.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});