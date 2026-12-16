# MediVault

A minimal, red-and-white personal medical records management web application built with Next.js App Router (JavaScript), Tailwind CSS, SQLite with Prisma ORM, Next.js API routes, and local PDF file storage.

## Features

- **Patient Authentication**: Registration and sign-in with `bcryptjs` password hashing and `httpOnly` signed JWT session cookies.
- **Protected Patient Portal**: Route protection via Next.js `proxy.js` plus server-side session verification.
- **PDF Medical Document Uploads**: Upload `.pdf` files up to **5 MB** with title, category, document date, and optional notes. Strict server-side MIME, extension, size, and `%PDF-` magic-byte validation.
- **Records Management**: Live keyword search, category filtering, sorting, inline PDF preview modal, direct PDF download, and confirmed record deletion.
- **Chronological Medical Timeline**: Date-ordered health history grouped by month and year with category filters.
- **Dashboard Summary**: Total records, active categories, latest document date, vault storage used, category distribution, and recent uploads.

## Modular Service Architecture (AWS-Ready)

Core backend logic is isolated from the UI and API routes inside `src/services/` so local adapters can be replaced cleanly with AWS services later:

| Concern | Local MVP Module | Future AWS Replacement |
| :--- | :--- | :--- |
| Authentication | `src/services/auth/authService.js` + `tokenService.js` | Amazon Cognito (JWKS + Hosted UI / SDK) |
| Database | `src/services/db/databaseService.js` (SQLite + Prisma) | Amazon DynamoDB DocumentClient |
| File Storage | `src/services/storage/storageService.js` (Local FS) | Amazon S3 (`PutObject` / `GetObject` / `DeleteObject`) |
| Backend API | `src/app/api/*` | AWS Lambda / API Gateway or Next.js API Routes |

Every document lookup, download, and deletion enforces per-patient ownership (`patientId`) inside the service layer.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` (already created for local dev) and configure `AUTH_SECRET` if needed.
3. Push the Prisma SQLite schema and generate the client:
   ```bash
   npm run db:push
   ```
4. (Optional) Seed fictional demo patient & 5 sample PDF records:
   ```bash
   npm run db:seed
   ```
   - Demo Email: `claire.bennett@medivault.demo`
   - Demo Password: `MediVaultDemo1!`
5. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
