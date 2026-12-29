import crypto from "node:crypto";

/** Admin reset code settings. */
export const RESET_CODE_TTL_MS = 10 * 60 * 1000;
export const RESET_SESSION_TTL_MS = 15 * 60 * 1000;
export const MAX_CODE_ATTEMPTS = 5;
export const MAX_CODES_PER_HOUR = 5;

function hmacKey(): string {
  return process.env.RESET_CODE_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "mw-reset";
}

function sign(value: string): string {
  return crypto.createHmac("sha256", hmacKey()).update(value).digest("hex");
}

/** Hash a 6-digit code before saving it in the database. */
export function hashCode(code: string): string {
  return sign("code:" + code);
}

/** Hash the short-lived token returned after the code is verified. */
export function hashResetToken(token: string): string {
  return sign("token:" + token);
}

/** Create a random 6-digit code, for example "048213". */
export function generateCode(): string {
  return String(crypto.randomInt(0, 1000000)).padStart(6, "0");
}

/** Create a random token for the new-password step. */
export function generateResetToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/** Compare two hashes in constant time. */
export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}
