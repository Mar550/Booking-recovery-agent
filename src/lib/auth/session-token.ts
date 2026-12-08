import { SignJWT, jwtVerify } from "jose";
import type { SessionUser } from "@/types/auth";

export const SESSION_COOKIE = "ar_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET must be set in .env.local (at least 32 characters).",
    );
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    clinicId: user.clinicId,
    clinicSlug: user.clinicSlug,
    clinicName: user.clinicName,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getAuthSecret());
}

export async function verifySessionToken(
  token: string,
): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret(), {
      algorithms: ["HS256"],
    });
    const userId = payload.sub;
    if (typeof userId !== "string") return null;
    return {
      userId,
      clinicId: String(payload.clinicId),
      clinicSlug: String(payload.clinicSlug),
      clinicName: String(payload.clinicName),
      email: String(payload.email),
      displayName: String(payload.displayName),
      role: payload.role as SessionUser["role"],
    };
  } catch {
    return null;
  }
}