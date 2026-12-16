import { serverConfig } from "@/services/config";

export async function GET() {
  return Response.json({
    ok: true,
    data: {
      service: "MediVault API",
      providers: {
        auth: serverConfig.auth.provider,
        database: serverConfig.db.provider,
        storage: serverConfig.storage.provider,
      },
    },
  });
}
