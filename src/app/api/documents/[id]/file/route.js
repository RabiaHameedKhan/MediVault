import { authService } from "@/services/auth/authService";
import { databaseService } from "@/services/db/databaseService";
import { errorToResponse } from "@/services/errors";
import { storageService } from "@/services/storage/storageService";

export async function GET(request, { params }) {
  try {
    const patient = await authService.requireAuthenticatedPatient();
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const isDownload = searchParams.get("download") === "1";

    const { dto, storageKey } = await databaseService.getOwnedDocumentRecord(id, patient.id);
    const fileBuffer = await storageService.getFileBuffer(storageKey);

    const safeFilename = (dto.originalName || "medical-record.pdf").replace(/["\\]/g, "_");
    const disposition = isDownload ? "attachment" : "inline";

    return new Response(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(fileBuffer.length),
        "Content-Disposition": `${disposition}; filename="${safeFilename}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return errorToResponse(error);
  }
}
