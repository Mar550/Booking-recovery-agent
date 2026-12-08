export * from "./constants";
export { Clinic, type ClinicDocument } from "./Clinic";
export { User, type UserDocument } from "./User";
export { Patient, type PatientDocument } from "./Patient";
export {
  WaitingListEntry,
  type WaitingListEntryDocument,
} from "./WaitingListEntry";
export { Appointment, type AppointmentDocument } from "./Appointment";
export { Match, type MatchDocument } from "./Match";
export { ImportHistory, type ImportHistoryDocument } from "./ImportHistory";
export { CancelledSlot, type CancelledSlotDocument } from "./CancelledSlot";
export {
  AppointmentTypeCatalog,
  type AppointmentTypeCatalogDocument,
} from "./AppointmentTypeCatalog";
export {
  LocationCatalog,
  type LocationCatalogDocument,
} from "./LocationCatalog";
export { RecoveryAudit, type RecoveryAuditDocument } from "./RecoveryAudit";
export {
  assertSameClinic,
  applyClinicScopePlugin,
  type ClinicScoped,
} from "./plugins/clinicScope";

import connectDB from "@/lib/mongodb";
import { Appointment } from "./Appointment";
import { Clinic } from "./Clinic";
import { CancelledSlot } from "./CancelledSlot";
import { AppointmentTypeCatalog } from "./AppointmentTypeCatalog";
import { LocationCatalog } from "./LocationCatalog";
import { RecoveryAudit } from "./RecoveryAudit";
import { ImportHistory } from "./ImportHistory";
import { Match } from "./Match";
import { Patient } from "./Patient";
import { User } from "./User";
import { WaitingListEntry } from "./WaitingListEntry";

const MODELS = [
  Clinic,
  User,
  Patient,
  WaitingListEntry,
  Appointment,
  CancelledSlot,
  AppointmentTypeCatalog,
  LocationCatalog,
  RecoveryAudit,
  Match,
  ImportHistory,
] as const;

/** Register schemas and ensure indexes (call once at app bootstrap or in a script). */
export async function registerModelsAndIndexes(): Promise<void> {
  await connectDB();
  await Promise.all(MODELS.map((m) => m.createIndexes()));
}