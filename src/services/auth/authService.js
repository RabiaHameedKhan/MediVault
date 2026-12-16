import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { serverConfig } from "../config";
import { databaseService } from "../db/databaseService";
import { AuthError, ValidationError } from "../errors";
import { signSessionToken, verifySessionToken } from "./tokenService";

const BCRYPT_ROUNDS = 12;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_POLICY_REGEX = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_]).{8,}$/;

/**
 * Provider-agnostic Authentication Service.
 * Currently backed by bcryptjs + signed HTTP-only JWT cookies.
 * Designed so Amazon Cognito (Hosted UI / SRP / JWKS verification) can replace
 * this implementation without modifying API routes or React components.
 */
export const authService = {
  validateRegistrationInput({ fullName, email, password }) {
    if (!fullName || typeof fullName !== "string" || fullName.trim().length < 2) {
      throw new ValidationError("Please enter your full name (at least 2 characters).");
    }
    if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      throw new ValidationError("Please enter a valid email address.");
    }
    if (!password || typeof password !== "string" || !PASSWORD_POLICY_REGEX.test(password)) {
      throw new ValidationError(
        "Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character."
      );
    }
  },

  async registerPatient({ fullName, email, password, dateOfBirth = null, phone = null }) {
    this.validateRegistrationInput({ fullName, email, password });

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const patient = await databaseService.createPatient({
      fullName,
      email,
      passwordHash,
      dateOfBirth,
      phone,
    });

    await this.createSessionCookie(patient);
    return patient;
  },

  async authenticatePatient({ email, password }) {
    if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      throw new ValidationError("Please enter a valid email address.");
    }
    if (!password || typeof password !== "string") {
      throw new ValidationError("Please enter your password.");
    }

    const record = await databaseService.findPatientAuthByEmail(email);
    if (!record) {
      throw new AuthError("Invalid email or password.", "INVALID_CREDENTIALS");
    }

    const passwordMatches = await bcrypt.compare(password, record.passwordHash);
    if (!passwordMatches) {
      throw new AuthError("Invalid email or password.", "INVALID_CREDENTIALS");
    }

    const patient = {
      id: record.id,
      fullName: record.fullName,
      email: record.email,
      dateOfBirth: record.dateOfBirth || null,
      phone: record.phone || null,
      createdAt: record.createdAt.toISOString(),
    };

    await this.createSessionCookie(patient);
    return patient;
  },

  async createSessionCookie(patient) {
    const token = await signSessionToken(
      {
        patientId: patient.id,
        email: patient.email,
        fullName: patient.fullName,
      },
      serverConfig.auth.sessionTtlSeconds
    );

    const cookieStore = await cookies();
    cookieStore.set(serverConfig.auth.cookieName, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: serverConfig.auth.sessionTtlSeconds,
    });
  },

  async clearSessionCookie() {
    const cookieStore = await cookies();
    cookieStore.set(serverConfig.auth.cookieName, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
  },

  async getCurrentPatient() {
    const cookieStore = await cookies();
    const token = cookieStore.get(serverConfig.auth.cookieName)?.value;
    if (!token) return null;

    const claims = await verifySessionToken(token);
    if (!claims?.patientId) return null;

    return databaseService.findPatientById(claims.patientId);
  },

  async requireAuthenticatedPatient() {
    const patient = await this.getCurrentPatient();
    if (!patient) {
      throw new AuthError("Please sign in to access your medical records.");
    }
    return patient;
  },
};
