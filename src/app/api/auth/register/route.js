import { authService } from "@/services/auth/authService";
import { errorToResponse } from "@/services/errors";

export async function POST(request) {
  try {
    const body = await request.json();
    const patient = await authService.registerPatient({
      fullName: body?.fullName,
      email: body?.email,
      password: body?.password,
      dateOfBirth: body?.dateOfBirth,
      phone: body?.phone,
    });

    return Response.json(
      {
        ok: true,
        data: { patient },
      },
      { status: 201 }
    );
  } catch (error) {
    return errorToResponse(error);
  }
}
