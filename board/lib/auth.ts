// Connexion simple par mot de passe (étape 1).
// Le cookie contient une signature HMAC : impossible à fabriquer sans SESSION_SECRET.
// Plus tard (ouverture aux clientes), on passera sur Supabase Auth.

export const SESSION_COOKIE = "tsb_session";
export const SESSION_DAYS = 30;

const encoder = new TextEncoder();

async function hmac(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Buffer.from(sig).toString("base64url");
}

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("SESSION_SECRET manquant ou trop court (16 caractères minimum).");
  }
  return secret;
}

export async function createSessionToken(): Promise<string> {
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const payload = `v1.${expires}`;
  return `${payload}.${await hmac(getSecret(), payload)}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const expires = Number(parts[1]);
  if (!Number.isFinite(expires) || expires < Date.now()) return false;
  const expected = await hmac(getSecret(), `${parts[0]}.${parts[1]}`);
  return timingSafeEqual(expected, parts[2]);
}

export function checkPassword(input: string): boolean {
  const password = process.env.BOARD_PASSWORD;
  if (!password) return false;
  return timingSafeEqual(password, input);
}

function timingSafeEqual(a: string, b: string): boolean {
  const ab = encoder.encode(a);
  const bb = encoder.encode(b);
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < Math.max(ab.length, bb.length); i++) {
    diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0);
  }
  return diff === 0;
}
