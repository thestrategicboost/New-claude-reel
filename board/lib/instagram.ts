// Lecture de tes vraies statistiques via l'API officielle de Meta (Graph API).
// Le code secret (META_ACCESS_TOKEN) reste sur le serveur : il n'est jamais envoyé au navigateur.

// META_GRAPH_URL sert uniquement aux tests locaux (faux serveur) ; en production on parle directement à Meta.
const GRAPH = process.env.META_GRAPH_URL ?? "https://graph.facebook.com/v27.0";
const NB_REELS_MAX = 50;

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

async function lireReels(ig: string): Promise<ReelBrut[]> {
  const reels: Media[] = [];
  let apres: string | undefined;
  for (let page = 0; page < 4 && reels.length < NB_REELS_MAX; page++) {
    const res = await graph<{ data: Media[]; paging?: { cursors?: { after?: string }; next?: string } }>(`${ig}/media`, {
      fields: "id,caption,media_product_type,timestamp,permalink,thumbnail_url,is_shared_to_feed,like_count,comments_count",
      limit: "50",
      ...(apres ? { after: apres } : {}),
    });
    reels.push(...res.data.filter((m) => m.media_product_type === "REELS"));
    apres = res.paging?.next ? res.paging.cursors?.after : undefined;
    if (!apres) break;
  }
  const liste = reels.slice(0, NB_REELS_MAX);

  // Le taux de « skip » (part des gens qui passent avant 3 s) n'existe pas sur tous les comptes :
  // on le teste une fois sur le premier Reel avant de le demander pour tous.
  let skipDispo = false;
  if (liste[0]) {
    skipDispo = await graph<{ data: Insight[] }>(`${liste[0].id}/insights`, { metric: "reels_skip_rate" })
      .then((r) => valeur(r.data, "reels_skip_rate") !== null)
      .catch(() => false);
  }

  return parPaquets(liste, 6, async (m) => {
    const metric = ["views", "reach", "saved", "shares", "ig_reels_avg_watch_time", ...(skipDispo ? ["reels_skip_rate"] : [])];
    // Une seule métrique refusée fait échouer toute la demande (c'est le cas de certains Reels d'essai) :
    // dans ce cas on redemande chaque métrique séparément pour garder tout ce qui est disponible.
    let complet = true;
    const ins = await graph<{ data: Insight[] }>(`${m.id}/insights`, { metric: metric.join(",") }).catch(async () => {
      const unes = await Promise.all(
        metric.map((x) => graph<{ data: Insight[] }>(`${m.id}/insights`, { metric: x }).then((r) => r.data).catch(() => null)),
      );
      complet = unes.every(Boolean);
      return { data: unes.flatMap((u) => u ?? []) };
    });
    const skip = valeur(ins.data, "reels_skip_rate");
    const moyMs = valeur(ins.data, "ig_reels_avg_watch_time");
    return {
      id: m.id,
      legende: m.caption ?? "",
      date: m.timestamp,
      permalink: m.permalink,
      miniature: m.thumbnail_url,
      vues: valeur(ins.data, "views") ?? 0,
      portee: valeur(ins.data, "reach"),
      likes: m.like_count ?? 0,
      commentaires: m.comments_count ?? 0,
      partages: valeur(ins.data, "shares") ?? 0,
      enregistrements: valeur(ins.data, "saved") ?? 0,
      dureeMoyenne: moyMs === null ? null : Math.round(moyMs / 100) / 10,
      restent3s: skip === null ? null : Math.round(100 - skip),
      essai: m.is_shared_to_feed === false,
      statsIncompletes: !complet || valeur(ins.data, "views") === null,
    };
  });
}
