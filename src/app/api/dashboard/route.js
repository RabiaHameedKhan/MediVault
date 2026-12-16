import { authService } from "@/services/auth/authService";
import { databaseService } from "@/services/db/databaseService";
import { errorToResponse } from "@/services/errors";

export async function GET() {
  try {
    const patient = await authService.requireAuthenticatedPatient();
    const summary = await databaseService.getDashboardSummaryForPatient(patient.id);

    return Response.json({
      ok: true,
      data: {
        patient,
        summary,
      },
    });
  } catch (error) {
    return errorToResponse(error);
  }
}
