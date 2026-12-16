import { DOCUMENT_CATEGORIES } from "@/lib/constants";
import { authService } from "@/services/auth/authService";
import { databaseService } from "@/services/db/databaseService";
import { ValidationError, errorToResponse } from "@/services/errors";
import { storageService } from "@/services/storage/storageService";

export async function GET(request) {
  try {
    const patient = await authService.requireAuthenticatedPatient();
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "All";
    const sort = searchParams.get("sort") || "newest";

    const documents = await databaseService.listDocumentsByPatient(patient.id, {
      search,
      category,
      sort,
    });

    return Response.json({
      ok: true,
      data: { documents },
    });
  } catch (error) {
    return errorToResponse(error);
  }
}

export async function POST(request) {
  let savedStorageKey = null;

  try {
    const patient = await authService.requireAuthenticatedPatient();
    const formData = await request.formData();

    const title = String(formData.get("title") || "").trim();
    const category = String(formData.get("category") || "").trim();
    const documentDateRaw = String(formData.get("documentDate") || "").trim();
    const notes = String(formData.get("notes") || "").trim();
    const file = formData.get("file");

    if (title.length < 2 || title.length > 150) {
      throw new ValidationError("Document title must be between 2 and 150 characters.");
    }

    if (!DOCUMENT_CATEGORIES.includes(category)) {
      throw new ValidationError("Please select a valid document category.");
    }

    const parsedDate = new Date(documentDateRaw);
    if (!documentDateRaw || Number.isNaN(parsedDate.getTime())) {
      throw new ValidationError("Please provide a valid document date.");
    }

    if (notes.length > 500) {
      throw new ValidationError("Notes cannot exceed 500 characters.");
    }

    const validatedFile = await storageService.validateAndReadPdfFile(file);
    const { storageKey } = await storageService.saveFile({
      patientId: patient.id,
      buffer: validatedFile.buffer,
    });
    savedStorageKey = storageKey;

    const document = await databaseService.createDocument({
      patientId: patient.id,
      title,
      category,
      documentDate: parsedDate,
      notes: notes || null,
      originalName: validatedFile.originalName,
      storageKey,
      mimeType: validatedFile.mimeType,
      fileSizeBytes: validatedFile.fileSizeBytes,
    });

    return Response.json(
      {
        ok: true,
        data: { document },
      },
      { status: 201 }
    );
  } catch (error) {
    if (savedStorageKey) {
      await storageService.deleteFile(savedStorageKey).catch(() => {});
    }
    return errorToResponse(error);
  }
}
