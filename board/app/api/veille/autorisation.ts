import { timingSafeEqual } from "node:crypto";

// Vérifie le mot de passe CRON_SECRET envoyé par Vercel (réveil automatique) ou par Apify (fin de veille).
export function autorise(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const recu = req.headers.get("authorization") ?? "";
  const attendu = `Bearer ${secret}`;
  const a = Buffer.from(recu);
  const b = Buffer.from(attendu);
  return a.length === b.length && timingSafeEqual(a, b);
}
