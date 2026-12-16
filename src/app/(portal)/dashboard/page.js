import { DashboardView } from "@/components/DashboardView";
import { authService } from "@/services/auth/authService";
import { databaseService } from "@/services/db/databaseService";

export default async function DashboardPage() {
  const patient = await authService.requireAuthenticatedPatient();
  const summary = await databaseService.getDashboardSummaryForPatient(patient.id);

  return <DashboardView patient={patient} summary={summary} />;
}
