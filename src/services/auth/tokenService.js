import { SignJWT, jwtVerify } from "jose";

function getSecretKey() {
  const secret =
    process.env.AUTH_SECRET ||
    "medivault-fallback-dev-secret-do-not-use-in-prod-32";
  return new TextEncoder().encode(secret);
}

export async function signSessionToken({ patientId, email, fullName }, ttlSeconds = 60 * 60 * 24 * 7) {
  return new SignJWT({
    sub: patientId,
    email,
    fullName,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });
    if (!payload?.sub) return null;
    return {
      patientId: String(payload.sub),
      email: payload.email ? String(payload.email) : "",
      fullName: payload.fullName ? String(payload.fullName) : "",
    };
  } catch {
    return null;
  }
}
