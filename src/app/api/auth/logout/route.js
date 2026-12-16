import { authService } from "@/services/auth/authService";
import { errorToResponse } from "@/services/errors";

export async function POST() {
  try {
    await authService.clearSessionCookie();
    return Response.json({
      ok: true,
      data: { signedOut: true },
    });
  } catch (error) {
    return errorToResponse(error);
  }
}
