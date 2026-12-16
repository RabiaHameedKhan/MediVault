import { authService } from "@/services/auth/authService";
import { errorToResponse } from "@/services/errors";

export async function POST(request) {
  try {
    const body = await request.json();
    const patient = await authService.authenticatePatient({
      email: body?.email,
      password: body?.password,
    });

    return Response.json({
      ok: true,
      data: { patient },
    });
  } catch (error) {
    return errorToResponse(error);
  }
}
