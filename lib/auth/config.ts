import "server-only";
import { createHash } from "node:crypto";

export interface AdminAuthConfig {
  username: string;
  passwordHash: string;
  credentialFingerprint: string;
}

export function getAdminAuthConfig(): AdminAuthConfig | null {
  const username = process.env.ADMIN_USERNAME?.trim();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();

  if (!username || !passwordHash) {
    return null;
  }

  // Must be an encoded Argon2id hash
  if (!passwordHash.startsWith("$argon2id$")) {
    return null;
  }

  const credentialFingerprint = createHash("sha256")
    .update(`${username}\0${passwordHash}`)
    .digest("hex");

  return { username, passwordHash, credentialFingerprint };
}

export function isAdminAuthConfigured(): boolean {
  return getAdminAuthConfig() !== null;
}

export function hashOpaqueValue(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function isSecureCookieEnabled(): boolean {
  return (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_INSECURE_LOCAL_COOKIE !== "true"
  );
}
