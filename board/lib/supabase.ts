import "server-only";

// Accès à la base Supabase, uniquement côté serveur.
// La clé secrète vit dans les variables d'environnement de Vercel, jamais dans le code.

const URL_BASE = process.env.SUPABASE_URL?.replace(/\/$/, "");
const CLE = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();

export function supabasePret(): boolean {
  return Boolean(URL_BASE && CLE);
}

function entetes(extra: Record<string, string> = {}): Record<string, string> {
  if (!CLE) throw new Error("La base de données n'est pas branchée (SUPABASE_SECRET_KEY manquante).");
  // Les nouvelles clés « sb_secret_… » se passent seulement dans « apikey ».
  // Les anciennes clés (JWT service_role) se passent aussi en « Authorization ».
  const h: Record<string, string> = { apikey: CLE, ...extra };
  if (!CLE.startsWith("sb_")) h.Authorization = `Bearer ${CLE}`;
  return h;
}

async function verifier(res: Response, quoi: string): Promise<void> {
  if (res.ok) return;
  let detail = "";
  try {
    const j = await res.json();
    detail = j.message ?? j.error ?? JSON.stringify(j);
  } catch {
    detail = res.statusText;
  }
  throw new Error(`Base de données (${quoi}) : ${detail}`);
}

type Filtres = Record<string, string | number | undefined>;

function chemin(table: string, params: Filtres): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined) q.set(k, String(v));
  const s = q.toString();
  return `${URL_BASE}/rest/v1/${table}${s ? `?${s}` : ""}`;
}

/** Lecture. params = colonnes PostgREST, ex. { select: "*", username: "eq.jun_yuh", order: "vues.desc", limit: 10 } */
export async function lire<T>(table: string, params: Filtres = {}): Promise<T[]> {
  const res = await fetch(chemin(table, { select: "*", ...params }), { headers: entetes(), cache: "no-store" });
  await verifier(res, `lecture ${table}`);
  return (await res.json()) as T[];
}

/** Ajout de lignes, renvoie les lignes créées. */
export async function inserer<T>(table: string, lignes: object | object[]): Promise<T[]> {
  const res = await fetch(chemin(table, {}), {
    method: "POST",
    headers: entetes({ "Content-Type": "application/json", Prefer: "return=representation" }),
    body: JSON.stringify(lignes),
    cache: "no-store",
  });
  await verifier(res, `ajout ${table}`);
  return (await res.json()) as T[];
}

/** Ajoute ou met à jour (selon la colonne unique `conflit`). ignorer = garde l'existant tel quel. */
export async function upsert<T>(
  table: string,
  lignes: object[],
  conflit: string,
  ignorer = false,
): Promise<T[]> {
  if (lignes.length === 0) return [];
  const res = await fetch(chemin(table, { on_conflict: conflit }), {
    method: "POST",
    headers: entetes({
      "Content-Type": "application/json",
      Prefer: `resolution=${ignorer ? "ignore" : "merge"}-duplicates,return=representation`,
    }),
    body: JSON.stringify(lignes),
    cache: "no-store",
  });
  await verifier(res, `enregistrement ${table}`);
  return (await res.json()) as T[];
}

/** Modifie les lignes qui correspondent aux filtres. */
export async function modifier(table: string, filtres: Filtres, valeurs: object): Promise<void> {
  const res = await fetch(chemin(table, filtres), {
    method: "PATCH",
    headers: entetes({ "Content-Type": "application/json", Prefer: "return=minimal" }),
    body: JSON.stringify(valeurs),
    cache: "no-store",
  });
  await verifier(res, `modification ${table}`);
}

// ---- Stockage des images (les liens Instagram expirent au bout de quelques jours) ----

const BUCKET = "miniatures";
let bucketPret: Promise<void> | null = null;

function assurerBucket(): Promise<void> {
  bucketPret ??= (async () => {
    const res = await fetch(`${URL_BASE}/storage/v1/bucket/${BUCKET}`, { headers: entetes(), cache: "no-store" });
    if (res.ok) return;
    const cree = await fetch(`${URL_BASE}/storage/v1/bucket`, {
      method: "POST",
      headers: entetes({ "Content-Type": "application/json" }),
      // Public : ce ne sont que des couvertures de Reels publics, et le navigateur doit pouvoir les afficher.
      body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true, file_size_limit: 2_000_000 }),
      cache: "no-store",
    });
    if (!cree.ok && cree.status !== 409) await verifier(cree, "création du dossier d'images");
  })().catch((e) => {
    bucketPret = null;
    throw e;
  });
  return bucketPret;
}

/** Enregistre une image et renvoie son adresse publique durable. */
export async function stockerImage(nom: string, donnees: ArrayBuffer, type: string): Promise<string> {
  await assurerBucket();
  const res = await fetch(`${URL_BASE}/storage/v1/object/${BUCKET}/${nom}`, {
    method: "POST",
    headers: entetes({ "Content-Type": type, "x-upsert": "true", "Cache-Control": "max-age=31536000" }),
    body: donnees,
    cache: "no-store",
  });
  await verifier(res, "envoi d'une image");
  return `${URL_BASE}/storage/v1/object/public/${BUCKET}/${nom}`;
}

export function estImageStockee(url: string | null | undefined): boolean {
  return Boolean(url && URL_BASE && url.startsWith(`${URL_BASE}/storage/`));
}
