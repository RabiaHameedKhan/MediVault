import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { serverConfig } from "../config";
import { NotFoundError, PayloadTooLargeError, ValidationError } from "../errors";

const PDF_MAGIC_HEADER = Buffer.from("%PDF-", "ascii");

function sanitizeOriginalFilename(filename) {
  const base = path.basename(filename || "document.pdf");
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_");
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
}

function resolveSafeStoragePath(storageKey) {
  if (!storageKey || typeof storageKey !== "string") {
    throw new ValidationError("Invalid storage key.");
  }
  const rootDir = serverConfig.storage.localDir;
  const resolved = path.resolve(rootDir, storageKey);
  const rootWithSep = rootDir.endsWith(path.sep) ? rootDir : `${rootDir}${path.sep}`;
  if (!resolved.startsWith(rootWithSep)) {
    throw new ValidationError("Invalid file path.");
  }
  return resolved;
}

/**
 * Provider-agnostic File Storage Service.
 * Currently stores validated PDFs on local disk under STORAGE_LOCAL_DIR.
 * Designed so Amazon S3 (PutObject / GetObject / DeleteObject) can replace
 * these methods using the exact same `storageKey` contract.
 */
export const storageService = {
  async validateAndReadPdfFile(file) {
    if (!file || typeof file.arrayBuffer !== "function") {
      throw new ValidationError("Please attach a PDF file to upload.");
    }

    const originalName = sanitizeOriginalFilename(file.name);
    const maxBytes = serverConfig.storage.maxUploadSizeBytes;

    if (!file.name || !file.name.toLowerCase().endsWith(".pdf")) {
      throw new ValidationError("Only PDF (.pdf) documents are allowed.");
    }

    if (file.type && file.type !== "application/pdf") {
      throw new ValidationError("Invalid file type. Please upload a valid PDF document.");
    }

    if (typeof file.size === "number" && file.size <= 0) {
      throw new ValidationError("The selected PDF file is empty.");
    }

    if (typeof file.size === "number" && file.size > maxBytes) {
      throw new PayloadTooLargeError(
        `File size exceeds the maximum allowed limit of ${Math.round(maxBytes / (1024 * 1024))} MB.`
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (buffer.length === 0) {
      throw new ValidationError("The selected PDF file is empty.");
    }

    if (buffer.length > maxBytes) {
      throw new PayloadTooLargeError(
        `File size exceeds the maximum allowed limit of ${Math.round(maxBytes / (1024 * 1024))} MB.`
      );
    }

    // Verify PDF magic header (%PDF-) to reject spoofed extensions/MIME types
    if (buffer.length < PDF_MAGIC_HEADER.length || !buffer.subarray(0, 5).equals(PDF_MAGIC_HEADER)) {
      throw new ValidationError("The uploaded file is not a valid PDF document.");
    }

    return {
      originalName,
      mimeType: "application/pdf",
      fileSizeBytes: buffer.length,
      buffer,
    };
  },

  async saveFile({ patientId, buffer }) {
    const fileId = crypto.randomUUID();
    const storageKey = path.posix.join("patients", patientId, `${fileId}.pdf`);
    const absolutePath = resolveSafeStoragePath(storageKey);

    await fs.mkdir(path.dirname(absolutePath), { recursive: true });
    await fs.writeFile(absolutePath, buffer);

    return { storageKey };
  },

  async getFileBuffer(storageKey) {
    const absolutePath = resolveSafeStoragePath(storageKey);
    try {
      return await fs.readFile(absolutePath);
    } catch (error) {
      if (error?.code === "ENOENT") {
        throw new NotFoundError("Stored PDF file could not be located.");
      }
      throw error;
    }
  },

  async deleteFile(storageKey) {
    if (!storageKey) return;
    const absolutePath = resolveSafeStoragePath(storageKey);
    try {
      await fs.unlink(absolutePath);
    } catch (error) {
      if (error?.code !== "ENOENT") {
        throw error;
      }
    }
  },
};
