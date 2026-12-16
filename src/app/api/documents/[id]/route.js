import { authService } from "@/services/auth/authService";
import { databaseService } from "@/services/db/databaseService";
import { errorToResponse } from "@/services/errors";
import { storageService } from "@/services/storage/storageService";

export async function GET(_request, { params }) {
  try {
    const patient = await authService.requireAuthenticatedPatient();
    const { id } = await params;

    const { dto } = await databaseService.getOwnedDocumentRecord(id, patient.id);

    return Response.json({
      ok: true,
      data: { document: dto },
    });
  } catch (error) {
    return errorToResponse(error);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const patient = await authService.requireAuthenticatedPatient();
    const { id } = await params;

    const { deleted, storageKey } = await databaseService.deleteOwnedDocument(id, patient.id);
    await storageService.deleteFile(storageKey);

    return Response.json({
      ok: true,
      data: { deleted },
    });
  } catch (error) {
    return errorToResponse(error);
  }
}
