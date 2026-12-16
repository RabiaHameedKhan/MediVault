import { prisma } from "./prismaClient";
import { ConflictError, NotFoundError } from "../errors";

/**
 * Strips sensitive fields before returning a patient record to callers/UI.
 */
function toSafePatientDTO(patient) {
  if (!patient) return null;
  return {
    id: patient.id,
    fullName: patient.fullName,
    email: patient.email,
    dateOfBirth: patient.dateOfBirth || null,
    phone: patient.phone || null,
    createdAt: patient.createdAt.toISOString(),
  };
}

/**
 * Normalizes document metadata into a storage-agnostic DTO.
 * Notice: storageKey is kept server-side or abstracted; the frontend downloads via API ID.
 */
function toDocumentDTO(doc) {
  if (!doc) return null;
  return {
    id: doc.id,
    patientId: doc.patientId,
    title: doc.title,
    category: doc.category,
    documentDate: doc.documentDate.toISOString(),
    notes: doc.notes || "",
    originalName: doc.originalName,
    mimeType: doc.mimeType,
    fileSizeBytes: doc.fileSizeBytes,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

/**
 * Local SQLite/Prisma Database Adapter.
 * To migrate to AWS DynamoDB, implement the same methods against DynamoDB DocumentClient
 * and export the selected adapter based on serverConfig.db.provider.
 */
export const databaseService = {
  async createPatient({ fullName, email, passwordHash, dateOfBirth = null, phone = null }) {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await prisma.patient.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictError("An account with this email address already exists.");
    }

    const patient = await prisma.patient.create({
      data: {
        fullName: fullName.trim(),
        email: normalizedEmail,
        passwordHash,
        dateOfBirth: dateOfBirth?.trim() || null,
        phone: phone?.trim() || null,
      },
    });

    return toSafePatientDTO(patient);
  },

  async findPatientAuthByEmail(email) {
    const normalizedEmail = email.trim().toLowerCase();
    return prisma.patient.findUnique({
      where: { email: normalizedEmail },
    });
  },

  async findPatientById(patientId) {
    if (!patientId) return null;
    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
    });
    return toSafePatientDTO(patient);
  },

  async createDocument({
    patientId,
    title,
    category,
    documentDate,
    notes = null,
    originalName,
    storageKey,
    mimeType,
    fileSizeBytes,
  }) {
    const doc = await prisma.medicalDocument.create({
      data: {
        patientId,
        title: title.trim(),
        category,
        documentDate: new Date(documentDate),
        notes: notes?.trim() || null,
        originalName,
        storageKey,
        mimeType,
        fileSizeBytes,
      },
    });
    return toDocumentDTO(doc);
  },

  async listDocumentsByPatient(
    patientId,
    { search = "", category = "All", sort = "newest" } = {}
  ) {
    const where = { patientId };

    if (category && category !== "All") {
      where.category = category;
    }

    const trimmedSearch = search.trim();
    if (trimmedSearch) {
      where.OR = [
        { title: { contains: trimmedSearch } },
        { originalName: { contains: trimmedSearch } },
        { notes: { contains: trimmedSearch } },
      ];
    }

    let orderBy = [{ documentDate: "desc" }, { createdAt: "desc" }];
    if (sort === "oldest") {
      orderBy = [{ documentDate: "asc" }, { createdAt: "asc" }];
    } else if (sort === "uploaded") {
      orderBy = [{ createdAt: "desc" }];
    } else if (sort === "title") {
      orderBy = [{ title: "asc" }];
    }

    const docs = await prisma.medicalDocument.findMany({
      where,
      orderBy,
    });

    return docs.map(toDocumentDTO);
  },

  /**
   * Enforces patient ownership on document lookup.
   * Returns storageKey only for internal server use (e.g., streaming/deleting from storage).
   */
  async getOwnedDocumentRecord(documentId, patientId) {
    if (!documentId || !patientId) {
      throw new NotFoundError("Medical record not found.");
    }
    const doc = await prisma.medicalDocument.findFirst({
      where: {
        id: documentId,
        patientId,
      },
    });

    if (!doc) {
      throw new NotFoundError("Medical record not found.");
    }

    return {
      dto: toDocumentDTO(doc),
      storageKey: doc.storageKey,
    };
  },

  async deleteOwnedDocument(documentId, patientId) {
    const { dto, storageKey } = await this.getOwnedDocumentRecord(documentId, patientId);

    await prisma.medicalDocument.delete({
      where: { id: dto.id },
    });

    return { deleted: dto, storageKey };
  },

  async getDashboardSummaryForPatient(patientId) {
    const allDocs = await prisma.medicalDocument.findMany({
      where: { patientId },
      orderBy: [{ createdAt: "desc" }],
    });

    const totalDocuments = allDocs.length;
    const totalStorageBytes = allDocs.reduce((sum, doc) => sum + doc.fileSizeBytes, 0);

    const categoryMap = new Map();
    let latestDocumentDate = null;

    for (const doc of allDocs) {
      categoryMap.set(doc.category, (categoryMap.get(doc.category) || 0) + 1);
      if (!latestDocumentDate || doc.documentDate > latestDocumentDate) {
        latestDocumentDate = doc.documentDate;
      }
    }

    const categoryBreakdown = Array.from(categoryMap.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    const recentDocuments = allDocs.slice(0, 5).map(toDocumentDTO);

    return {
      totalDocuments,
      totalStorageBytes,
      categoriesCount: categoryBreakdown.length,
      latestDocumentDate: latestDocumentDate ? latestDocumentDate.toISOString() : null,
      categoryBreakdown,
      recentDocuments,
    };
  },
};
