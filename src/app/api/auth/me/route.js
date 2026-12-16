import { authService } from "@/services/auth/authService";
import { errorToResponse } from "@/services/errors";

export async function GET() {
  try {
    const patient = await authService.requireAuthenticatedPatient();
    return Response.json({
      ok: true,
      data: { patient },
    });
  } catch (error) {
    return errorToResponse(error);
  }
}
