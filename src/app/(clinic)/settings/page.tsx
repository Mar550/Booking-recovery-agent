import { hasRole, requireSession } from "@/lib/auth/access";
import { ClinicSettingsForm } from "@/components/settings/ClinicSettingsForm";
import { getClinicForSession } from "@/services/clinicService";
import { notFound } from "next/navigation";

export default async function ClinicSettingsPage() {
  const session = await requireSession();
  const clinic = await getClinicForSession(session);

  if (!clinic) {
    notFound();
  }

  const canEdit = hasRole(session, ["admin"]);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-zinc-900">Clinic settings</h1>
      <p className="mt-2 text-sm text-zinc-600">
        Configuration applies only to <strong>{clinic.name}</strong>.
      </p>
      <div className="mt-8 max-w-lg">
        <ClinicSettingsForm
          readOnly={!canEdit}
          defaults={{
            name: clinic.name,
            defaultAppointmentMinutes:
              clinic.settings?.defaultAppointmentMinutes ?? 30,
            recoveryEnabled: clinic.settings?.recoveryEnabled ?? true,
          }}
        />
      </div>
    </div>
  );
}