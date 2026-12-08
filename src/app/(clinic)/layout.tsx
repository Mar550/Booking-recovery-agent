import { ClinicShell } from "@/components/layout/ClinicShell";
import { requireSession } from "@/lib/auth/access";

export const instant = false;

export default async function ClinicWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();
  return <ClinicShell session={session}>{children}</ClinicShell>;
}