/**
 * Syncs default locations and appointment types for every clinic.
 * Usage: npm run seed:appointment-types
 */
import { loadEnvLocal } from "../src/lib/loadEnvLocal";

loadEnvLocal();

async function main() {
  const { default: connectDB } = await import("../src/lib/mongodb");
  const { Clinic } = await import("../src/models/Clinic");
  const { syncDefaultAppointmentTypes } =
    await import("../src/services/appointmentTypeService");
  const { syncDefaultLocations } = await import("../src/services/locationService");

  await connectDB();
  const clinics = await Clinic.find({ status: "active" }).lean();
  for (const clinic of clinics) {
    const id = clinic._id.toString();
    await Promise.all([
      syncDefaultAppointmentTypes(id),
      syncDefaultLocations(id),
    ]);
    console.log(`Catalogs synced for ${clinic.slug}`);
  }
  console.log(`Done. ${clinics.length} clinic(s).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});