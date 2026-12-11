// Lecture de tes vraies statistiques via l'API officielle de Meta (Graph API).
// Le code secret (META_ACCESS_TOKEN) reste sur le serveur : il n'est jamais envoyé au navigateur.

// META_GRAPH_URL sert uniquement aux tests locaux (faux serveur) ; en production on parle directement à Meta.
const GRAPH = process.env.META_GRAPH_URL ?? "https://graph.facebook.com/v27.0";
const NB_REELS_MAX = 60; // Reels les plus vus pour lesquels on lit aussi la durée regardée et les 3 secondes

export type ReelBrut = {
  id: string;
  legende: string;
  date: string; // ISO
  permalink?: string;
  miniature?: string;
  vues: number;
  portee: number | null;
  likes: number;
  commentaires: number;
  partages: number;
  enregistrements: number;
  dureeMoyenne: number | null; // secondes
  restent3s: number | null; // %
  essai: boolean; // Reel d'essai (montré d'abord aux non-abonnées, absent de la grille du profil)
  statsIncompletes: boolean;
};

export type InstagramBrut = {
  profil: {
    username: string;
    nom: string;
    bio: string;
    abonnes: number;
    publications: number;
    photo?: string;
  };
  reels: ReelBrut[];
  abonnesParJour: { date: string; gagnes: number }[];
  vues30j: number | null;
  majLe: string;
};

type Insight = { name: string; values?: { value: number; end_time?: string }[]; total_value?: { value: number } };

async function graph<T>(chemin: string, params: Record<string, string> = {}): Promise<T> {
  const token = process.env.META_ACCESS_TOKEN;
  if (!token) throw new Error("Le code d'accès Instagram (META_ACCESS_TOKEN) n'est pas encore rangé dans Vercel.");
  const url = new URL(`${GRAPH}/${chemin}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = json?.error?.message ?? `erreur ${res.status}`;
    throw new Error(`Instagram a répondu : ${msg}`);
  }
  return json as T;
}

function valeur(data: Insight[], nom: string): number | null {
  const m = data.find((d) => d.name === nom);
  if (!m) return null;
  const v = m.total_value?.value ?? m.values?.[0]?.value;
  return typeof v === "number" ? v : null;
}

// Exécute les tâches par petits paquets pour respecter les limites de requêtes de Meta.
async function parPaquets<T, R>(items: T[], taille: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += taille) {
    out.push(...(await Promise.all(items.slice(i, i + taille).map(fn))));
  }
  return out;
}

export async function lireInstagram(): Promise<InstagramBrut> {
  const ig = process.env.META_IG_USER_ID;
  if (!ig) throw new Error("L'identifiant du compte Instagram (META_IG_USER_ID) n'est pas encore rangé dans Vercel.");

  const maintenant = Math.floor(Date.now() / 1000);
  const il30j = maintenant - 30 * 86400;

  const [profil, medias, abonnes, vues] = await Promise.all([
    graph<{ username: string; name?: string; biography?: string; followers_count: number; media_count: number; profile_picture_url?: string }>(
      ig,
      { fields: "username,name,biography,followers_count,media_count,profile_picture_url" },
    ),
    lireReels(ig),
    graph<{ data: Insight[] }>(`${ig}/insights`, {
      metric: "follower_count",
      period: "day",
      since: String(il30j),
      until: String(maintenant),
    }).catch(() => ({ data: [] as Insight[] })),
    graph<{ data: Insight[] }>(`${ig}/insights`, {
      metric: "views",
      period: "day",
      metric_type: "total_value",
      since: String(il30j),
      until: String(maintenant),
    }).catch(() => ({ data: [] as Insight[] })),
  ]);

  const serie = abonnes.data.find((d) => d.name === "follower_count")?.values ?? [];
  const abonnesParJour = serie.map((v) => {
    // end_time = fin de la journée mesurée : on recule d'un jour pour afficher la bonne date.
    const d = new Date(v.end_time ?? Date.now());
    d.setUTCDate(d.getUTCDate() - 1);
    return { date: d.toISOString().slice(0, 10), gagnes: v.value };
  });

  return {
    profil: {
      username: profil.username,
      nom: profil.name ?? profil.username,
      bio: profil.biography ?? "",
      abonnes: profil.followers_count,
      publications: profil.media_count,
      photo: profil.profile_picture_url,
    },
    reels: medias,
    abonnesParJour,
    vues30j: valeur(vues.data, "views"),
    majLe: new Date().toISOString(),
  };
}

type Media = {
  id: string;
  caption?: string;
  media_product_type?: string;
  timestamp: string;
  permalink?: string;
  thumbnail_url?: string;
  is_shared_to_feed?: boolean;
  like_count?: number;
  comments_count?: number;
};

type MediaAvecStats = Media & { insights?: { data: Insight[] } };
type PageMedias = { data: MediaAvecStats[]; paging?: { cursors?: { after?: string }; next?: string } };

const CHAMPS = "id,caption,media_product_type,timestamp,permalink,thumbnail_url,is_shared_to_feed,like_count,comments_count";

// Lit une page de publications. On essaie d'obtenir les vues dans la même demande (beaucoup plus rapide) ;
// si Instagram refuse pour un des Reels de la page, on redemande la page sans les statistiques.
async function lirePage(ig: string, apres?: string): Promise<PageMedias> {
  const base = { limit: "100", ...(apres ? { after: apres } : {}) };
  for (const metriques of ["views,reach,saved,shares", "views"]) {
    try {
      return await graph<PageMedias>(`${ig}/media`, { ...base, fields: `${CHAMPS},insights.metric(${metriques})` });
    } catch {
      /* on essaie la version suivante */
    }
  }
  return graph<PageMedias>(`${ig}/media`, { ...base, fields: CHAMPS });
}

async function lireReels(ig: string): Promise<ReelBrut[]> {
  // 1. Tous tes Reels, pas seulement les plus récents : un vieux Reel d'essai peut être ton plus gros succès.
  const medias: MediaAvecStats[] = [];
  let apres: string | undefined;
  for (let page = 0; page < 12; page++) {
    const res = await lirePage(ig, apres);
    medias.push(...res.data.filter((m) => m.media_product_type === "REELS"));
    apres = res.paging?.next ? res.paging.cursors?.after : undefined;
    if (!apres) break;
  }

  const reels: ReelBrut[] = medias.map((m) => {
    const ins = m.insights?.data ?? [];
    const vues = valeur(ins, "views");
    return {
      id: m.id,
      legende: (m.caption ?? "").slice(0, 400),
      date: m.timestamp,
      permalink: m.permalink,
      miniature: m.thumbnail_url,
      vues: vues ?? 0,
      portee: valeur(ins, "reach"),
      likes: m.like_count ?? 0,
      commentaires: m.comments_count ?? 0,
      partages: valeur(ins, "shares") ?? 0,
      enregistrements: valeur(ins, "saved") ?? 0,
      dureeMoyenne: null,
      restent3s: null,
      essai: m.is_shared_to_feed === false,
      // Sans « reach », la page n'a eu que les vues : partages et enregistrements seront redemandés.
      statsIncompletes: vues === null || valeur(ins, "reach") === null,
    };
  });

  // 2. Détail (durée regardée, % qui restent après 3 s) pour tes Reels les plus vus, les plus récents
  //    et ceux dont les vues manquent encore. Ça limite le nombre de demandes envoyées à Meta.
  const parVues = [...reels].sort((a, b) => b.vues - a.vues).slice(0, NB_REELS_MAX);
  const recents = reels.slice(0, 15);
  const manquants = reels.filter((r) => r.statsIncompletes).slice(0, 120);
  const aDetailler = [...new Map([...parVues, ...recents, ...manquants].map((r) => [r.id, r])).values()];

  // Le taux de « skip » n'existe pas sur tous les comptes : on le teste une fois avant de le demander pour tous.
  let skipDispo = false;
  if (aDetailler[0]) {
    skipDispo = await graph<{ data: Insight[] }>(`${aDetailler[0].id}/insights`, { metric: "reels_skip_rate" })
      .then((r) => valeur(r.data, "reels_skip_rate") !== null)
      .catch(() => false);
  }

  await parPaquets(aDetailler, 8, async (r) => {
    const metric = [
      ...(r.statsIncompletes ? ["views", "reach", "saved", "shares"] : []),
      "ig_reels_avg_watch_time",
      ...(skipDispo ? ["reels_skip_rate"] : []),
    ];
    // Une seule métrique refusée fait échouer toute la demande (c'est le cas de certains Reels d'essai) :
    // dans ce cas on redemande chaque métrique séparément pour garder tout ce qui est disponible.
    const ins = await graph<{ data: Insight[] }>(`${r.id}/insights`, { metric: metric.join(",") })
      .then((x) => x.data)
      .catch(async () => {
        const unes = await Promise.all(
          metric.map((x) => graph<{ data: Insight[] }>(`${r.id}/insights`, { metric: x }).then((y) => y.data).catch(() => [] as Insight[])),
        );
        return unes.flat();
      });
    const moyMs = valeur(ins, "ig_reels_avg_watch_time");
    const skip = valeur(ins, "reels_skip_rate");
    r.dureeMoyenne = moyMs === null ? null : Math.round(moyMs / 100) / 10;
    r.restent3s = skip === null ? null : Math.round(100 - skip);
    if (r.statsIncompletes) {
      const vues = valeur(ins, "views") ?? (r.vues || null);
      r.vues = vues ?? 0;
      r.portee = valeur(ins, "reach") ?? r.portee;
      r.partages = valeur(ins, "shares") ?? r.partages;
      r.enregistrements = valeur(ins, "saved") ?? r.enregistrements;
      r.statsIncompletes = vues === null;
    }
  });

  return reels;
}
