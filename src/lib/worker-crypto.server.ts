import { createHmac, timingSafeEqual } from "node:crypto";

export function signWorkerPayload(rawPayload: string, secret: string): string {
  return createHmac("sha256", secret).update(rawPayload, "utf8").digest("hex");
}

export function verifyWorkerCallbackSignature(
  rawBody: string,
  signatureHex: string | null | undefined,
  secret: string | undefined,
): boolean {
  if (!secret || !signatureHex) return false;
  const clean = signatureHex.replace(/^sha256=/i, "").trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(clean)) return false;

  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  const a = Buffer.from(clean, "hex");
  const b = Buffer.from(expected, "hex");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
