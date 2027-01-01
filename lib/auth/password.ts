import "server-only";
import { hash, verify } from "@node-rs/argon2";
import { timingSafeEqual } from "node:crypto";
import { getAdminAuthConfig } from "./config";

const ARGON2ID_ALGORITHM = 2; // Algorithm.Argon2id

const ARGON2_OPTIONS = {
  algorithm: ARGON2ID_ALGORITHM,
  memoryCost: 65536,
  timeCost: 3,
  parallelism: 1,
} as const;

// Precomputed lazy dummy hash so wrong-username checks take comparable time
let cachedDummyHash: string | null = null;

async function getDummyHash(): Promise<string> {
  if (!cachedDummyHash) {
    cachedDummyHash = await hash("sunaulo-jyoti-dummy-timing-shield-value", ARGON2_OPTIONS);
  }
  return cachedDummyHash;
}

export function constantTimeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    // Compare against itself to avoid immediate early-return leak
    timingSafeEqual(bufA, bufA);
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export async function verifyAdminPassword(password: string, passwordHash: string): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
}

export async function verifyAdminCredentials(
  submittedUsername: string,
  submittedPassword: string
): Promise<{ ok: true; credentialFingerprint: string; username: string } | { ok: false }> {
  const config = getAdminAuthConfig();
  if (!config) {
    // Fail closed when env config is missing or invalid
    return { ok: false };
  }

  const usernameMatches = constantTimeStringEqual(
    submittedUsername.trim(),
    config.username
  );

  // Always run Argon2id verify to resist username enumeration timing side-channels
  const hashToCheck = usernameMatches ? config.passwordHash : await getDummyHash();
  const passwordMatches = await verifyAdminPassword(submittedPassword, hashToCheck);

  if (!usernameMatches || !passwordMatches) {
    return { ok: false };
  }

  return {
    ok: true,
    username: config.username,
    credentialFingerprint: config.credentialFingerprint,
  };
}
