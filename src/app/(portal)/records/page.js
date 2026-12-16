import { RecordsManager } from "@/components/RecordsManager";
import { authService } from "@/services/auth/authService";
import { databaseService } from "@/services/db/databaseService";

export default async function RecordsPage() {
  const patient = await authService.requireAuthenticatedPatient();
  const documents = await databaseService.listDocumentsByPatient(patient.id, {
    sort: "newest",
  });

  return <RecordsManager initialDocuments={documents} />;
}
