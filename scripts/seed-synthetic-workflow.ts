/**
 * Loads synthetic waiting-list + cancelled slot rows for pilot walkthroughs.
 * Usage: npm run seed:pilot -- --slug=your-clinic-slug
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { loadEnvLocal } from "../src/lib/loadEnvLocal";

loadEnvLocal();

function slugFromArgs(): string | null {
  const arg = process.argv.find((a) => a.startsWith("--slug="));
  return arg ? arg.slice("--slug=".length) : null;
}

async function main() {
  const slug = slugFromArgs();
  if (!slug) {
    console.error("Usage: npm run seed:pilot -- --slug=your-clinic-slug");
    process.exit(1);
  }

  const { default: connectDB } = await import("../src/lib/mongodb");
  const { Clinic } = await import("../src/models/Clinic");
  const { User } = await import("../src/models/User");
  const { importWaitingListCsv } = await import(
    "../src/services/waitingListImportService"
  );
  const { importCancelledSlotsCsv, defaultCancelledColumnMapping } =
    await import("../src/services/cancelledSlotImportService");
  const { defaultColumnMapping } = await import(
    "../src/services/waitingListImportService"
  );
  const { parseCsv } = await import("../src/utils/csv");

  await connectDB();
  const clinic = await Clinic.findOne({ slug }).lean();
  if (!clinic) {
    console.error(`Clinic not found for slug: ${slug}`);
    process.exit(1);
  }

  const user = await User.findOne({ clinicId: clinic._id, role: "admin" }).lean();
  if (!user) {
    console.error("No admin user for clinic.");
    process.exit(1);
  }

  const session = {
    userId: user._id.toString(),
    clinicId: clinic._id.toString(),
    clinicSlug: clinic.slug,
    clinicName: clinic.name,
    email: user.email,
    displayName: user.displayName,
    role: "admin" as const,
  };

  const wlCsv = readFileSync(
    path.join(process.cwd(), "public", "waiting-list-sample.csv"),
    "utf8",
  );
  const wlHeaders = parseCsv(wlCsv).headers;
  const wlSummary = await importWaitingListCsv(
    session,
    "pilot-waiting-list-sample.csv",
    wlCsv,
    JSON.stringify(defaultColumnMapping(wlHeaders)),
  );

  const csCsv = readFileSync(
    path.join(process.cwd(), "public", "cancelled-slots-sample.csv"),
    "utf8",
  );
  const csHeaders = parseCsv(csCsv).headers;
  const csSummary = await importCancelledSlotsCsv(
    session,
    "pilot-cancelled-slots-sample.csv",
    csCsv,
    JSON.stringify(defaultCancelledColumnMapping(csHeaders)),
  );

  console.log("Waiting list import:", wlSummary);
  console.log("Cancelled slots import:", csSummary);
  console.log(`Pilot data ready for clinic "${clinic.name}". Open /matches to match.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});