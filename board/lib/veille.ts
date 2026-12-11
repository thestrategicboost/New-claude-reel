import "server-only";
import { estImageStockee, inserer, lire, modifier, stockerImage, supabasePret, upsert } from "./supabase";

// Veille des concurrentes.
// 1. Tous les 2 jours (ou avec le bouton), on demande à Apify de lire les derniers Reels publics des comptes suivis.
// 2. Quand Apify a fini, il prévient le Board, qui enregistre les Reels dans Supabase,
//    calcule la normale de chaque compte (médiane des vues) et le « × sa normale » de chaque Reel.
// 3. Pour les Reels qui sortent du lot, Groq (Whisper) écoute le début de la vidéo pour écrire le hook.

const APIFY = process.env.APIFY_API_URL ?? "https://api.apify.com/v2";
const GROQ = process.env.GROQ_API_URL ?? "https://api.groq.com/openai/v1";
const ACTEUR = "apify~instagram-reel-scraper";

export const MODULE = "winners";
const EMAIL_PROPRIETAIRE = "proprietaire@board.local";

// Réglages de prudence (coûts et limites de requêtes)
const REELS_PREMIERE_FOIS = 30; // pour calculer une vraie normale dès le départ
const REELS_ENSUITE = 6; // ensuite, les derniers Reels suffisent (et on reste dans le crédit gratuit d'Apify)
// Apify s'arrête seul au delà de ce montant par lecture
const PLAFOND_PREMIERE_FOIS = 2;
const PLAFOND_ENSUITE = 1;
const ECART_MIN_HEURES = 6; // pas deux veilles lancées à la main trop rapprochées
// Les comptes dont la normale a été calculée avant cette date sont relus en grand une fois
// (corrections du calcul de la normale du 11 décembre).
const RECALCUL_DEPUIS = "2026-12-11T14:55:00Z";
const SEUIL_WINNER = 2; // à partir de 2× sa normale, le Reel est analysé
const ANALYSES_PAR_VEILLE = 18; // Groq gratuit : 20 requêtes par minute
const MINIATURES_PAR_VEILLE = 80;

export const CONCURRENTES_DEPART: { username: string; langue: "FR" | "EN" }[] = [
  { username: "gbabusiness", langue: "FR" },
  { username: "lagenerationf", langue: "FR" },
  { username: "anaiskarsenti", langue: "FR" },
  { username: "digitania_", langue: "FR" },
  { username: "jessicadepraeter", langue: "FR" },
  { username: "lady_zee_life", langue: "FR" },
  { username: "thebboost", langue: "FR" },
  { username: "lou_boost_you", langue: "FR" },
  { username: "personalbrandlaunch", langue: "EN" },
  { username: "createcontent.club", langue: "EN" },
  { username: "brock11johnson", langue: "EN" },
  { username: "therealbrianmark", langue: "EN" },
  { username: "jun_yuh", langue: "EN" },
  { username: "bymoussari", langue: "FR" },
  { username: "kienobifilms", langue: "EN" },
  { username: "tatagamze", langue: "EN" },
  { username: "msdigitalsunshine", langue: "EN" },
  { username: "ameliagonzamonte", langue: "EN" },
  { username: "alex.a.d.l.e.r", langue: "EN" },
  { username: "alexis_cocogrowth", langue: "EN" },
  { username: "pimpbooster", langue: "FR" },
];

type Concurrente = {
  id: string;
  username: string;
  langue: string | null;
  mediane_vues: number | null;
  mediane_calculee_le: string | null;
  active: boolean;
};

type ReelBase = {
  id: string;
  concurrente_id: string;
  shortcode: string;
  url: string | null;
  miniature_url: string | null;
  publie_le: string | null;
  vues: number | null;
  likes: number | null;
  commentaires: number | null;
  duree_s: number | null;
  legende: string | null;
  ratio_normale: number | null;
  hook: string | null;
  hook_fr: string | null;
  transcription: string | null;
  format: string | null;
  pourquoi: string | null;
  analyse_le: string | null;
};

type Journal = {
  id: number;
  declenchee_par: string;
  debut: string;
  fin: string | null;
  statut: string;
  message: string | null;
};

// Ce que renvoie l'acteur Apify « Instagram Reel Scraper » (seuls les champs utiles)
type ItemApify = {
  shortCode?: string;
  url?: string;
  ownerUsername?: string;
  inputUrl?: string;
  username?: string;
  timestamp?: string;
  videoPlayCount?: number | null;
  videoViewCount?: number | null;
  likesCount?: number | null;
  commentsCount?: number | null;
  videoDuration?: number | null;
  caption?: string | null;
  displayUrl?: string | null;
  videoUrl?: string | null;
  error?: string;
  errorDescription?: string;
};

export function veillePrete(): { ok: boolean; manque: string[] } {
  const manque: string[] = [];
  if (!supabasePret()) manque.push("SUPABASE_URL / SUPABASE_SECRET_KEY");
  if (!process.env.APIFY_TOKEN) manque.push("APIFY_TOKEN");
  return { ok: manque.length === 0, manque };
}

// ---------------------------------------------------------------------------
// Base : propriétaire et comptes suivis
// ---------------------------------------------------------------------------

async function proprietaire(): Promise<string> {
  const lignes = await upsert<{ id: string }>(
    "utilisatrices",
    [{ email: EMAIL_PROPRIETAIRE, prenom: "Maé", marque: "The Strategic Boost", ig_username: "thestrategicboost.fr" }],
    "email",
  );
  if (lignes[0]) return lignes[0].id;
  const [u] = await lire<{ id: string }>("utilisatrices", { select: "id", email: `eq.${EMAIL_PROPRIETAIRE}` });
  return u.id;
}

async function comptesSuivis(uid: string): Promise<Concurrente[]> {
  // Ajoute les comptes de départ s'ils n'existent pas encore (sans réactiver un compte retiré).
  await upsert(
    "concurrentes",
    CONCURRENTES_DEPART.map((c) => ({ utilisatrice_id: uid, username: c.username, langue: c.langue })),
    "utilisatrice_id,username",
    true,
  );
  return lire<Concurrente>("concurrentes", { utilisatrice_id: `eq.${uid}`, active: "eq.true", order: "username" });
}

async function apify<T>(chemin: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${APIFY}${chemin}`, {
    ...init,
    headers: { Authorization: `Bearer ${process.env.APIFY_TOKEN?.trim()}`, "Content-Type": "application/json", ...init.headers },
    cache: "no-store",
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const j = await res.json();
      detail = j.error?.message ?? detail;
    } catch {}
    throw new Error(`Apify : ${detail}`);
  }
  return (await res.json()) as T;
}

function adresseBoard(): string {
  const d = process.env.BOARD_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (!d) throw new Error("Adresse du Board inconnue.");
  return d.startsWith("http") ? d.replace(/\/$/, "") : `https://${d}`;
}

// ---------------------------------------------------------------------------
// 1. Lancer une veille
// ---------------------------------------------------------------------------

function aRelireEnGrand(c: Concurrente): boolean {
  return c.mediane_vues === null || !c.mediane_calculee_le || c.mediane_calculee_le < RECALCUL_DEPUIS;
}

export async function lancerVeille(par: "automatique" | "bouton"): Promise<{ ok: boolean; message: string }> {
  const pret = veillePrete();
  if (!pret.ok) return { ok: false, message: `Il manque des réglages dans Vercel : ${pret.manque.join(", ")}.` };

  const uid = await proprietaire();

  // Une veille précédente pas encore traitée ? On essaie de la terminer d'abord.
  const enCours = await lire<Journal>("mises_a_jour", {
    utilisatrice_id: `eq.${uid}`,
    module: `eq.${MODULE}`,
    statut: "eq.en_cours",
    order: "debut.desc",
  });
  for (const j of enCours) {
    const runId = j.message?.replace(/^run:/, "");
    if (!runId) continue;
    const r = await traiterVeille(runId).catch(async (e: Error) => {
      // Veille introuvable chez Apify : on la clôt pour ne pas bloquer les suivantes.
      await modifier("mises_a_jour", { id: `eq.${j.id}` }, { statut: "erreur", fin: new Date().toISOString(), message: `${j.message} · ${e.message}` });
      return { fini: true, message: e.message };
    });
    if (!r.fini) return { ok: false, message: "Une veille est déjà en cours. Les résultats arrivent dans quelques minutes." };
  }

  const comptesAvant = await comptesSuivis(uid);
  // Le délai de 6 h ne s'applique pas quand des normales doivent être recalculées (correction).
  const aCorriger = comptesAvant.some((c) => c.mediane_vues !== null && (!c.mediane_calculee_le || c.mediane_calculee_le < RECALCUL_DEPUIS));
  let recalcule = false;
  if (aCorriger) {
    // Correction du calcul : on recalcule les normales avec les Reels déjà enregistrés, sans rien relire chez Apify.
    await recalculer(comptesAvant.filter((c) => c.mediane_vues !== null), comptesAvant);
    recalcule = true;
  }
  if (par === "bouton") {
    const [derniere] = await lire<Journal>("mises_a_jour", {
      utilisatrice_id: `eq.${uid}`,
      module: `eq.${MODULE}`,
      statut: "eq.ok",
      order: "debut.desc",
      limit: 1,
    });
    if (derniere && Date.now() - new Date(derniere.debut).getTime() < ECART_MIN_HEURES * 3_600_000) {
      if (recalcule) return { ok: true, message: "Les normales sont recalculées. Recharge la page pour voir les nouveaux écarts." };
      return {
        ok: false,
        message: `La dernière veille date de moins de ${ECART_MIN_HEURES} h. Les comptes n'ont presque rien publié depuis, j'économise ton crédit Apify.`,
      };
    }
  }

  const comptes = recalcule ? await comptesSuivis(uid) : comptesAvant;
  if (comptes.length === 0) return { ok: false, message: "Aucun compte suivi." };

  // Première lecture d'un compte : 30 Reels pour une vraie normale. Ensuite, 6 suffisent.
  // Deux groupes, pour qu'un compte nouveau (ou illisible) ne fasse pas tout relire en grand.
  const groupes = [
    { comptes: comptes.filter((c) => !aRelireEnGrand(c)), nb: REELS_ENSUITE },
    { comptes: comptes.filter(aRelireEnGrand), nb: REELS_PREMIERE_FOIS },
  ].filter((g) => g.comptes.length > 0);

  const webhooks = Buffer.from(
    JSON.stringify([
      {
        eventTypes: ["ACTOR.RUN.SUCCEEDED", "ACTOR.RUN.FAILED", "ACTOR.RUN.TIMED_OUT", "ACTOR.RUN.ABORTED"],
        requestUrl: `${adresseBoard()}/api/veille/apify`,
        headersTemplate: JSON.stringify({ Authorization: `Bearer ${process.env.CRON_SECRET ?? ""}` }),
      },
    ]),
  ).toString("base64");

  for (const g of groupes) {
    const run = await apify<{ data: { id: string } }>(
      `/acts/${ACTEUR}/runs?timeout=1800&maxTotalChargeUsd=${g.nb === REELS_PREMIERE_FOIS ? PLAFOND_PREMIERE_FOIS : PLAFOND_ENSUITE}&webhooks=${encodeURIComponent(webhooks)}`,
      {
        method: "POST",
        body: JSON.stringify({ username: g.comptes.map((c) => c.username), resultsLimit: g.nb }),
      },
    );
    await inserer("mises_a_jour", {
      utilisatrice_id: uid,
      module: MODULE,
      declenchee_par: par,
      statut: "en_cours",
      message: `run:${run.data.id}`,
    });
  }
  return {
    ok: true,
    message: `La veille est lancée sur ${comptes.length} comptes. Les résultats arrivent dans 5 à 15 minutes.`,
  };
}

// ---------------------------------------------------------------------------
// 2. Traiter une veille terminée
// ---------------------------------------------------------------------------

export async function traiterVeille(runId: string): Promise<{ fini: boolean; message: string }> {
  // On ne traite que les veilles lancées par le Board lui-même.
  const [journal] = await lire<Journal>("mises_a_jour", { message: `eq.run:${runId}`, module: `eq.${MODULE}`, limit: 1 });
  if (!journal) return { fini: true, message: "Veille inconnue, ignorée." };
  if (journal.statut !== "en_cours") return { fini: true, message: "Déjà traitée." };

  const terminer = (statut: "ok" | "erreur", message: string) =>
    modifier("mises_a_jour", { id: `eq.${journal.id}` }, { statut, fin: new Date().toISOString(), message: `run:${runId} · ${message}` });

  const run = await apify<{ data: { status: string; defaultDatasetId: string; statusMessage?: string } }>(
    `/actor-runs/${runId}`,
  );
  const statut = run.data.status;
  if (statut === "READY" || statut === "RUNNING") return { fini: false, message: "Pas encore finie." };
  if (statut !== "SUCCEEDED") {
    const m = `Apify a arrêté la veille (${statut}${run.data.statusMessage ? ` : ${run.data.statusMessage}` : ""}).`;
    await terminer("erreur", m);
    return { fini: true, message: m };
  }

  try {
    const items = await apify<ItemApify[]>(`/datasets/${run.data.defaultDatasetId}/items?clean=true&format=json&limit=3000`);
    const bilan = await enregistrer(items);
    await terminer("ok", bilan);
    return { fini: true, message: bilan };
  } catch (e) {
    const m = (e as Error).message;
    await terminer("erreur", m);
    return { fini: true, message: m };
  }
}

function proprio(it: ItemApify): string | undefined {
  const u = it.ownerUsername ?? it.username;
  if (u) return u.toLowerCase();
  const m = (it.inputUrl ?? (it.error ? it.url : undefined))?.match(/instagram\.com\/([^/?#]+)/i);
  return m?.[1]?.toLowerCase();
}

export function mediane(valeurs: number[]): number | null {
  const v = valeurs.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (v.length === 0) return null;
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}

async function enregistrer(items: ItemApify[]): Promise<string> {
  const uid = await proprietaire();
  const comptes = await lire<Concurrente>("concurrentes", { utilisatrice_id: `eq.${uid}` });
  const parNom = new Map(comptes.map((c) => [c.username.toLowerCase(), c]));

  const sansErreur = items.filter((it) => !it.error && it.shortCode);

  // Instagram a deux compteurs : le nouveau (« lectures », celui affiché sur l'application)
  // et un ancien, bien plus bas. Mélanger les deux fausse la normale.
  // On n'utilise donc que le nouveau, et l'ancien seulement pour un compte qui n'a jamais le nouveau.
  const nouveauCompteur = new Set(sansErreur.filter((it) => (it.videoPlayCount ?? 0) > 0).map((it) => proprio(it)));
  let sansVues = 0;
  const vuesDe = (it: ItemApify): number | null => {
    const v = nouveauCompteur.has(proprio(it)) ? it.videoPlayCount : it.videoViewCount;
    if (v == null || v <= 0) {
      sansVues++;
      return null;
    }
    return v;
  };
  const enErreur = [...new Set(items.filter((it) => it.error).map((it) => proprio(it) ?? "?"))];

  // 2a. Enregistre les Reels (sans toucher aux hooks et analyses déjà faits)
  const lignes = sansErreur
    .map((it) => {
      const c = parNom.get(proprio(it) ?? "");
      if (!c) return null;
      return {
        concurrente_id: c.id,
        shortcode: it.shortCode!,
        url: it.url ?? `https://www.instagram.com/reel/${it.shortCode}/`,
        publie_le: it.timestamp ?? null,
        vues: vuesDe(it),
        likes: it.likesCount != null && it.likesCount >= 0 ? it.likesCount : null,
        commentaires: it.commentsCount ?? null,
        duree_s: it.videoDuration != null ? Math.round(it.videoDuration * 10) / 10 : null,
        legende: it.caption?.slice(0, 2000) ?? null,
        maj_le: new Date().toISOString(),
      };
    })
    .filter((l): l is NonNullable<typeof l> => l !== null);
  // Un même Reel peut sortir deux fois : on garde une seule ligne par shortcode.
  const uniques = [...new Map(lignes.map((l) => [l.shortcode, l])).values()];
  await upsert("reels_concurrentes", uniques, "shortcode");

  // 2b. Normale de chaque compte lu dans ce lot
  const dansLeLot = new Set(uniques.map((l) => l.concurrente_id));
  const { tous, ratios } = await recalculer(comptes.filter((x) => dansLeLot.has(x.id)), comptes);
  const ratioDe = new Map(ratios.map((r) => [r.shortcode, r.ratio_normale]));

  // 2c. Couvertures : copiées dans Supabase, car les liens Instagram expirent
  const itemDe = new Map(sansErreur.map((it) => [it.shortCode!, it]));
  const aCopier = tous
    .filter((r) => !estImageStockee(r.miniature_url) && itemDe.get(r.shortcode)?.displayUrl)
    .sort((a, b) => (ratioDe.get(b.shortcode) ?? 0) - (ratioDe.get(a.shortcode) ?? 0))
    .slice(0, MINIATURES_PAR_VEILLE);
  let images = 0;
  await parPaquets(aCopier, 6, async (r) => {
    try {
      const res = await fetch(itemDe.get(r.shortcode)!.displayUrl!, { cache: "no-store" });
      if (!res.ok) return;
      const type = res.headers.get("content-type") ?? "image/jpeg";
      const url = await stockerImage(`${r.shortcode}.jpg`, await res.arrayBuffer(), type);
      await modifier("reels_concurrentes", { id: `eq.${r.id}` }, { miniature_url: url });
      images++;
    } catch {
      // Une image qui ne se copie pas n'empêche pas le reste.
    }
  });

  // 2d. Analyse des Reels qui sortent du lot (hook écouté par Groq, format, pourquoi ça marche)
  const ilYa60j = Date.now() - 60 * 86_400_000;
  const aAnalyser = tous
    .filter((r) => !r.analyse_le && itemDe.has(r.shortcode) && (ratioDe.get(r.shortcode) ?? 0) >= SEUIL_WINNER)
    .filter((r) => r.publie_le && new Date(r.publie_le).getTime() > ilYa60j)
    .sort((a, b) => (ratioDe.get(b.shortcode) ?? 0) - (ratioDe.get(a.shortcode) ?? 0))
    .slice(0, ANALYSES_PAR_VEILLE);
  const complets = await lire<ReelBase & { concurrentes: { username: string } }>("reels_concurrentes", {
    select: "*,concurrentes(username)",
    id: `in.(${aAnalyser.map((r) => r.id).join(",") || "00000000-0000-0000-0000-000000000000"})`,
  });
  let analyses = 0;
  let ecoutes = 0;
  await parPaquets(complets, 2, async (r) => {
    const video = itemDe.get(r.shortcode)?.videoUrl;
    const ecoute = video ? await transcrire(video).catch(() => null) : null;
    if (ecoute?.hook) ecoutes++;
    const hook = ecoute?.hook || premiereLigne(r.legende) || "";
    const analyse = analyser({
      hook,
      legende: r.legende ?? "",
      ratio: ratioDe.get(r.shortcode) ?? r.ratio_normale ?? 0,
      duree: r.duree_s,
      likes: r.likes,
      commentaires: r.commentaires,
      compte: r.concurrentes.username,
      hookEcoute: Boolean(ecoute?.hook),
    });
    await modifier(
      "reels_concurrentes",
      { id: `eq.${r.id}` },
      {
        hook: hook || null,
        transcription: ecoute?.texte ?? null,
        format: analyse.format,
        pourquoi: analyse.pourquoi,
        analyse_le: new Date().toISOString(),
      },
    );
    analyses++;
  });

    const morceaux = [`${uniques.length} Reels lus sur ${dansLeLot.size} comptes`, `${analyses} analysés dont ${ecoutes} hooks écoutés`, `${images} couvertures copiées`];
  if (sansVues) morceaux.push(`${sansVues} Reels sans nombre de vues lisible, ignorés`);
  if (enErreur.length) morceaux.push(`comptes illisibles : ${enErreur.join(", ")}`);
  return morceaux.join(" · ");
}

/**
 * Normale d'un compte = médiane des vues de ses 30 derniers Reels (sans ceux de moins de 2 jours).
 * Les Reels d'essai, montrés seulement à des non abonnés, font souvent très peu de vues :
 * on écarte les Reels sous 10 % d'un « bon Reel » du compte (80e percentile), pour ne pas écraser la normale.
 */
export function normale(vues: number[]): number | null {
  const v = vues.filter((x) => Number.isFinite(x) && x > 0);
  if (v.length === 0) return null;
  const tries = [...v].sort((a, b) => a - b);
  const bonReel = tries[Math.min(tries.length - 1, Math.floor(tries.length * 0.8))];
  const gardes = v.filter((x) => x >= bonReel * 0.1);
  return mediane(gardes.length >= 3 ? gardes : v);
}

async function recalculer(aCalculer: Concurrente[], comptes: Concurrente[]) {
  const tous = await lire<ReelBase>("reels_concurrentes", {
    select: "id,concurrente_id,shortcode,publie_le,vues,miniature_url,transcription,analyse_le,ratio_normale",
    concurrente_id: `in.(${comptes.map((c) => c.id).join(",")})`,
    order: "publie_le.desc",
    limit: 5000,
  });
  const ilYa2j = Date.now() - 2 * 86_400_000;
  const ratios: { shortcode: string; concurrente_id: string; ratio_normale: number | null }[] = [];
  for (const c of aCalculer) {
    const siens = tous.filter((r) => r.concurrente_id === c.id && r.vues != null);
    const base = siens.filter((r) => r.publie_le && new Date(r.publie_le).getTime() < ilYa2j).slice(0, 30);
    const med = normale((base.length >= 5 ? base : siens.slice(0, 30)).map((r) => r.vues!));
    if (!med) continue;
    await modifier("concurrentes", { id: `eq.${c.id}` }, { mediane_vues: Math.round(med), mediane_calculee_le: new Date().toISOString() });
    // Un Reel sans vues lisibles perd son ancien écart, pour ne pas garder un chiffre faux.
    for (const r of tous.filter((x) => x.concurrente_id === c.id && x.vues == null)) ratios.push({ shortcode: r.shortcode, concurrente_id: c.id, ratio_normale: null });
    for (const r of siens) ratios.push({ shortcode: r.shortcode, concurrente_id: c.id, ratio_normale: Math.round((r.vues! / med) * 100) / 100 });
  }
  await upsert("reels_concurrentes", ratios, "shortcode");
  return { tous, ratios };
}

async function parPaquets<T>(liste: T[], n: number, f: (x: T) => Promise<void>): Promise<void> {
  for (let i = 0; i < liste.length; i += n) await Promise.all(liste.slice(i, i + n).map(f));
}

function premiereLigne(t: string | null): string {
  if (!t) return "";
  const l = t.split("\n").map((x) => x.replace(/#[\p{L}\p{N}_]+/gu, "").trim()).find((x) => x.length > 3) ?? "";
  return l.length > 160 ? `${l.slice(0, 157)}…` : l;
}

// ---------------------------------------------------------------------------
// 3. Écoute du hook avec Groq (Whisper)
// ---------------------------------------------------------------------------

type Segment = { start: number; end: number; text: string };

async function transcrire(videoUrl: string): Promise<{ hook: string; texte: string; langue?: string } | null> {
  if (!process.env.GROQ_API_KEY) return null;

  const envoyer = async (corps: FormData) => {
    for (let essai = 0; essai < 2; essai++) {
      const res = await fetch(`${GROQ}/audio/transcriptions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY?.trim()}` },
        body: corps,
        cache: "no-store",
      });
      if (res.status === 429 && essai === 0) {
        // Limite de requêtes de Groq : on attend ce qu'il demande, puis on réessaie une fois.
        const attente = Math.min(Number(res.headers.get("retry-after") ?? 10), 30);
        await new Promise((r) => setTimeout(r, attente * 1000));
        continue;
      }
      if (!res.ok) return null;
      return (await res.json()) as { text: string; language?: string; segments?: Segment[] };
    }
    return null;
  };

  const formulaire = () => {
    const f = new FormData();
    f.set("model", "whisper-large-v3-turbo");
    f.set("response_format", "verbose_json");
    f.set("temperature", "0");
    return f;
  };

  // D'abord en donnant l'adresse de la vidéo à Groq, sinon en lui envoyant le fichier.
  const parLien = formulaire();
  parLien.set("url", videoUrl);
  let r = await envoyer(parLien);
  if (!r) {
    const v = await fetch(videoUrl, { cache: "no-store" });
    if (!v.ok) return null;
    const octets = await v.arrayBuffer();
    if (octets.byteLength > 24_000_000) return null;
    const parFichier = formulaire();
    parFichier.set("file", new Blob([octets], { type: "video/mp4" }), "reel.mp4");
    r = await envoyer(parFichier);
  }
  if (!r) return null;

  const texte = (r.text ?? "").trim();
  // Le hook = ce qui est dit dans les ~5 premières secondes (au moins la première phrase).
  const segs = r.segments ?? [];
  let hook = segs.filter((s, i) => i === 0 || s.start < 5).map((s) => s.text.trim()).join(" ").trim();
  if (!hook) hook = texte.split(/(?<=[.!?])\s/)[0] ?? "";
  // Pas de parole (musique seule) : Whisper invente parfois quelques mots, on ignore.
  if (hook.split(/\s+/).filter(Boolean).length < 3) return { hook: "", texte, langue: r.language };
  if (hook.length > 220) hook = `${hook.slice(0, 217)}…`;
  return { hook, texte, langue: r.language };
}

// ---------------------------------------------------------------------------
// 4. Format et « pourquoi ça marche » (règles simples ; Claude prendra le relais à l'étape 4)
// ---------------------------------------------------------------------------

export type FormatVeille = "Duel avec mon clone" | "How-to" | "Liste numérotée" | "Face caméra" | "Storytelling";

const NOMBRES = "(\\d+|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|two|three|four|five|six|seven|eight|nine|ten)";

export function devinerFormat(hook: string, legende: string): FormatVeille {
  const t = `${hook} ${legende.slice(0, 300)}`.toLowerCase();
  if (/\bclone\b|moi vs moi|me vs me|version de moi|ma version|my version|moi contre moi/.test(t)) return "Duel avec mon clone";
  const h = hook.toLowerCase();
  if (
    new RegExp(`^\\W*${NOMBRES}\\b`).test(h) ||
    new RegExp(`\\b${NOMBRES} (choses|erreurs|signes|étapes|etapes|astuces|conseils|outils|raisons|phrases|règles|questions|idées|idees|leçons|secrets|façons|habitudes|ideas|lessons|secrets|questions|things|mistakes|signs|steps|tips|ways|tools|reasons|rules|habits)\\b`).test(h)
  )
    return "Liste numérotée";
  if (/\b(comment|how to|how i|voici comment|here's how|heres how|tuto|tutorial|step by step|étape par étape)\b/.test(t)) return "How-to";
  if (/\b(j'ai|quand j|il y a \d+ ans|ce jour|i was|when i|i used to|my story|mon histoire|i quit|j'ai quitté)\b/.test(h)) return "Storytelling";
  return "Face caméra";
}

function arrondi(r: number): string {
  return r >= 10 ? String(Math.round(r)) : r.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
}

function phraseEcart(ratio: number, compte: string): string {
  if (ratio < 1.5) return `Ce Reel a fait à peu près les vues habituelles de @${compte}.`;
  return `Ce Reel a fait ${arrondi(ratio)} fois plus de vues que la normale de @${compte}, donc il a touché bien plus de monde que ses abonnées habituelles.`;
}

export function analyser(p: {
  hook: string;
  legende: string;
  ratio: number;
  duree: number | null;
  likes: number | null;
  commentaires: number | null;
  compte: string;
  hookEcoute: boolean;
}): { format: FormatVeille; pourquoi: string } {
  const format = devinerFormat(p.hook, p.legende);
  const h = p.hook.toLowerCase();
  const phrases: string[] = [];


  if (!p.hook) phrases.push("Il n'y a pas de parole au début : tout passe par l'image et le texte à l'écran.");
  else if (/\?/.test(p.hook)) phrases.push("Le hook pose une question, alors on reste pour entendre la réponse.");
  else if (/\b(arrête|arrete|stop|personne ne|nobody|never|jamais|don't|n'achète|oublie|faux|wrong|lie|mensonge)\b/.test(h))
    phrases.push("Le hook prend le contrepied d'une idée reçue, ça crée une tension qui donne envie de comprendre.");
  else if (new RegExp(`\\b${NOMBRES}\\b`).test(h))
    phrases.push("Le hook annonce un chiffre précis, la promesse paraît concrète et rapide à obtenir.");
  else if (/\b(tu|ton|ta|tes|toi|you|your)\b/.test(h))
    phrases.push("Le hook s'adresse directement à la personne qui regarde, elle se sent visée dès la première seconde.");
  else phrases.push("Le hook entre dans le sujet tout de suite, sans présentation ni introduction.");

  if (format === "Duel avec mon clone") phrases.push("Le duel met en scène un conflit intérieur que tout le monde connaît, c'est vivant et rythmé.");
  else if (format === "Liste numérotée") phrases.push("Avec une liste, on se compare point par point et on attend le dernier, ça garde l'attention.");
  else if (format === "How-to") phrases.push("C'est un tuto : on repart avec quelque chose d'utile, donc on l'enregistre pour plus tard.");
  else if (format === "Storytelling") phrases.push("L'histoire personnelle crée de l'attachement, on veut connaître la fin.");

  if (p.duree != null) {
    if (p.duree <= 15) phrases.push("Il est très court, donc beaucoup de gens le regardent en entier et le revoient.");
    else if (p.duree > 45) phrases.push("Il dure plus de 45 secondes et tient quand même l'attention, signe d'un contenu dense.");
  }
  if (p.likes && p.commentaires && p.commentaires / p.likes > 0.08)
    phrases.push("Les commentaires sont très nombreux, sûrement grâce à un mot clé ou une question posée à la fin.");

  phrases.push("Pour toi : garde la structure du hook et du format, et change le sujet pour parler à ta cible.");
  return { format, pourquoi: phrases.join(" ") };
}

// ---------------------------------------------------------------------------
// 5. Lecture pour les pages du Board
// ---------------------------------------------------------------------------

export type Winner = {
  id: string;
  compte: string;
  langue: "FR" | "EN";
  date: string;
  vues: number;
  mediane: number;
  ratio: number;
  hook: string;
  hookFr?: string;
  format: FormatVeille;
  duree: number | null;
  pourquoi: string;
  miniature?: string;
  url?: string;
  teinte: number;
};

export type DonneesVeille = {
  source: "veille" | "exemple";
  raison?: string; // pourquoi on montre l'exemple
  majLe?: string;
  enCours: boolean;
  dernierBilan?: string;
  comptes: { username: string; langue: "FR" | "EN"; mediane: number | null }[];
  winners: Winner[];
};

type LigneWinner = ReelBase & { concurrentes: { username: string; langue: string | null; mediane_vues: number | null } };

function versWinner(r: LigneWinner, i: number): Winner {
  return {
    id: r.id,
    compte: r.concurrentes.username,
    langue: r.concurrentes.langue === "EN" ? "EN" : "FR",
    date: r.publie_le ?? new Date().toISOString(),
    vues: r.vues ?? 0,
    mediane: r.concurrentes.mediane_vues ?? 0,
    ratio: r.ratio_normale ?? 0,
    hook: r.hook || premiereLigne(r.legende) || "(pas de texte)",
    hookFr: r.hook_fr ?? undefined,
    format: (r.format as FormatVeille) ?? devinerFormat(r.hook ?? "", r.legende ?? ""),
    duree: r.duree_s,
    pourquoi: r.pourquoi
      ? `${phraseEcart(r.ratio_normale ?? 0, r.concurrentes.username)} ${r.pourquoi.replace(/^Ce Reel a fait .*? habituelles\. /, "")}`
      : "L'analyse de ce Reel sera faite à la prochaine veille.",
    miniature: estImageStockee(r.miniature_url) ? r.miniature_url! : undefined,
    url: r.url ?? undefined,
    teinte: i % 6,
  };
}

export async function lireVeille(): Promise<DonneesVeille> {
  const vide: DonneesVeille = { source: "exemple", enCours: false, comptes: [], winners: [] };
  const pret = veillePrete();
  if (!pret.ok) return { ...vide, raison: "La veille n'est pas encore branchée." };
  try {
    const [u] = await lire<{ id: string }>("utilisatrices", { select: "id", email: `eq.${EMAIL_PROPRIETAIRE}` });
    if (!u) return { ...vide, raison: "La première veille n'a pas encore tourné." };
    const [comptes, journal] = await Promise.all([
      lire<Concurrente>("concurrentes", { utilisatrice_id: `eq.${u.id}`, active: "eq.true", order: "username" }),
      lire<Journal>("mises_a_jour", { utilisatrice_id: `eq.${u.id}`, module: `eq.${MODULE}`, order: "debut.desc", limit: 5 }),
    ]);
    const depuis = new Date(Date.now() - 45 * 86_400_000).toISOString();
    const lignes = await lire<LigneWinner>("reels_concurrentes", {
      select: "*,concurrentes!inner(username,langue,mediane_vues,active,utilisatrice_id)",
      "concurrentes.utilisatrice_id": `eq.${u.id}`,
      "concurrentes.active": "eq.true",
      publie_le: `gte.${depuis}`,
      ratio_normale: "gte.1.5",
      order: "ratio_normale.desc",
      limit: 80,
    });
    const ok = journal.find((j) => j.statut === "ok");
    const base = {
      enCours: journal.some((j) => j.statut === "en_cours"),
      majLe: ok?.fin ?? undefined,
      dernierBilan: journal[0]?.message?.replace(/^run:\S+( · )?/, "") || undefined,
      comptes: comptes.map((c) => ({ username: c.username, langue: (c.langue === "EN" ? "EN" : "FR") as "FR" | "EN", mediane: c.mediane_vues })),
    };
    if (lignes.length === 0)
      return {
        ...vide,
        ...base,
        raison: base.enCours
          ? "La première veille est en cours. Reviens dans quelques minutes."
          : journal[0]?.statut === "erreur"
            ? `La dernière veille n'a pas abouti. Raison : ${base.dernierBilan}`
            : "La première veille n'a pas encore tourné.",
      };
    return { source: "veille", ...base, winners: lignes.map(versWinner) };
  } catch (e) {
    return { ...vide, raison: `La veille n'a pas pu être lue. Raison : ${(e as Error).message}` };
  }
}

export async function lireWinner(id: string): Promise<Winner | null> {
  if (!supabasePret() || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  try {
    const [r] = await lire<LigneWinner>("reels_concurrentes", {
      select: "*,concurrentes(username,langue,mediane_vues)",
      id: `eq.${id}`,
      limit: 1,
    });
    return r ? versWinner(r, 0) : null;
  } catch {
    return null;
  }
}
