import { TimelineView } from "@/components/TimelineView";
import { authService } from "@/services/auth/authService";
import { databaseService } from "@/services/db/databaseService";

export default async function TimelinePage() {
  const patient = await authService.requireAuthenticatedPatient();
  const documents = await databaseService.listDocumentsByPatient(patient.id, {
    sort: "newest",
  });

  return <TimelineView initialDocuments={documents} />;
}
