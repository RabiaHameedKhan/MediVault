import path from "node:path";

/**
 * Server-only configuration module.
 * Never import this file from Client Components.
 * Provider flags allow swapping local adapters for AWS services (Cognito, DynamoDB, S3).
 */
export const serverConfig = {
  auth: {
    provider: process.env.AUTH_PROVIDER || "local",
    secret:
      process.env.AUTH_SECRET ||
      "medivault-fallback-dev-secret-do-not-use-in-prod-32",
    cookieName: "medivault_session",
    sessionTtlSeconds: 60 * 60 * 24 * 7, // 7 days
  },
  db: {
    provider: process.env.DB_PROVIDER || "sqlite-prisma",
  },
  storage: {
    provider: process.env.STORAGE_PROVIDER || "local-fs",
    localDir: path.resolve(
      /*turbopackIgnore: true*/
      process.cwd(),
      process.env.STORAGE_LOCAL_DIR || "./storage/uploads"
    ),
    maxUploadSizeBytes: Number(process.env.MAX_UPLOAD_SIZE_BYTES || 5 * 1024 * 1024),
  },
};
