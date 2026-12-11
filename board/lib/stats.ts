import { unstable_cache } from "next/cache";
import { lireInstagram, type InstagramBrut } from "./instagram";
import { ABONNES_PAR_JOUR, DERNIERE_MAJ, MES_REELS, PROFIL } from "./sample-data";

// Données de « Mes statistiques » et de la « Vue d'ensemble ».
// Les chiffres sont gardés en mémoire 24 h (mise à jour automatique chaque jour),
// et le bouton « Mettre à jour » force une nouvelle lecture.

export const TAG_INSTAGRAM = "instagram";

export type Reel = {
  id: string;
  titre: string;
  hook: string;
  date: string;
  permalink?: string;
  miniature?: string;
  vues: number;
  portee: number | null;
  partages: number;
  enregistrements: number;
  commentaires: number;
  dureeMoyenne: number | null;
  restent3s: number | null;
  foisNormale: number; // vues / médiane de tes Reels
  explication: string;
  bilan: "bon" | "moyen";
  teinte: number;
  essai: boolean;
  statsIncompletes: boolean;
};

export type Stats = {
  source: "instagram" | "exemple";
  erreur?: string;
  majLe: string;
  profil: { username: string; abonnes: number };
  reels: Reel[]; // triés du plus vu au moins vu
  abonnesParJour: { date: string; gagnes: number }[];
  nouveauxAbonnes30j: number;
  vues30j: number;
  reels30j: number;
  essais: { nb: number; medianeVues: number; medianeClassiques: number; meilleur?: Reel };
};

const lireEnCache = unstable_cache(lireInstagram, ["instagram-v3"], { revalidate: 86400, tags: [TAG_INSTAGRAM] });

export async function getStats(): Promise<Stats> {
  if (!process.env.META_ACCESS_TOKEN) return exemple();
  try {
    return depuisInstagram(await lireEnCache());
  } catch (e) {
    return exemple(e instanceof Error ? e.message : "Erreur inconnue");
  }
}

function mediane(nums: number[]): number {
  if (!nums.length) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function decouper(legende: string): { titre: string; hook: string } {
  const premiere = legende.split("\n").map((l) => l.trim()).find(Boolean) ?? "";
  const propre = premiere.replace(/#\S+/g, "").trim();
  const court = (t: string, n: number) => (t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t);
  const phrase = propre.split(/(?<=[.!?])\s/)[0] ?? propre;
  return { titre: court(phrase || "Reel sans légende", 70), hook: court(propre, 140) };
}

function depuisInstagram(d: InstagramBrut): Stats {
  const medVues = mediane(d.reels.map((r) => r.vues)) || 1;
  const medDuree = mediane(d.reels.map((r) => r.dureeMoyenne ?? 0).filter(Boolean));
  const medPartages = mediane(d.reels.map((r) => r.partages / Math.max(r.vues, 1)));
  const medEnreg = mediane(d.reels.map((r) => r.enregistrements / Math.max(r.vues, 1)));

  const reels: Reel[] = d.reels
    .map((r, i) => {
      const { titre, hook } = decouper(r.legende);
      const foisNormale = r.vues / medVues;
      const reel = {
        id: r.id,
        titre,
        hook,
        date: r.date,
        permalink: r.permalink,
        miniature: r.miniature,
        vues: r.vues,
        portee: r.portee,
        partages: r.partages,
        enregistrements: r.enregistrements,
        commentaires: r.commentaires,
        dureeMoyenne: r.dureeMoyenne,
        restent3s: r.restent3s,
        foisNormale,
        teinte: i % 6,
        essai: r.essai,
        statsIncompletes: r.statsIncompletes,
        bilan: (foisNormale >= 1 ? "bon" : "moyen") as Reel["bilan"],
        explication: "",
      };
      reel.explication = expliquer(reel, { medDuree, medPartages, medEnreg });
      return reel;
    })
    .sort((a, b) => b.vues - a.vues);

  const il30j = Date.now() - 30 * 86400_000;
  const recents = reels.filter((r) => new Date(r.date).getTime() >= il30j);
  const essais = reels.filter((r) => r.essai);

  return {
    essais: {
      nb: essais.length,
      medianeVues: mediane(essais.map((r) => r.vues)),
      medianeClassiques: mediane(reels.filter((r) => !r.essai).map((r) => r.vues)),
      meilleur: essais[0],
    },
    source: "instagram",
    majLe: d.majLe,
    profil: { username: d.profil.username, abonnes: d.profil.abonnes },
    reels,
    abonnesParJour: d.abonnesParJour,
    nouveauxAbonnes30j: d.abonnesParJour.reduce((s, j) => s + j.gagnes, 0),
    vues30j: d.vues30j ?? recents.reduce((s, r) => s + r.vues, 0),
    reels30j: recents.length,
  };
}

// Explication simple, sans jargon, en attendant l'analyse par Claude (étape 4).
function expliquer(
  r: Pick<Reel, "vues" | "foisNormale" | "restent3s" | "dureeMoyenne" | "partages" | "enregistrements" | "date" | "essai" | "statsIncompletes">,
  ref: { medDuree: number; medPartages: number; medEnreg: number },
): string {
  const phrases: string[] = [];
  const x = r.foisNormale;
  if (r.statsIncompletes && r.vues === 0)
    return "Instagram n'a pas encore donné les chiffres de ce Reel. Ils apparaîtront à une prochaine mise à jour.";
  if (r.essai)
    phrases.push(
      x >= 1
        ? "C'est un Reel d'essai : il a été montré à des gens qui ne te suivent pas, et ils ont accroché. C'est un très bon sujet pour attirer de nouvelles abonnées."
        : "C'est un Reel d'essai : il a été montré à des gens qui ne te suivent pas, et le sujet ne les a pas encore assez retenus.",
    );
  const ageJours = (Date.now() - new Date(r.date).getTime()) / 86400_000;

  if (x >= 1.5) phrases.push(`Ce Reel a fait ${x.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} fois tes vues habituelles.`);
  else if (x >= 0.8) phrases.push("Ce Reel est dans ta moyenne habituelle.");
  else phrases.push("Ce Reel a fait moins de vues que d'habitude.");

  if (r.restent3s !== null) {
    if (r.restent3s >= 70) phrases.push(`Ton accroche fonctionne très bien : ${r.restent3s} % des gens restent après 3 secondes.`);
    else if (r.restent3s < 50)
      phrases.push(`Beaucoup de gens passent avant 3 secondes (seulement ${r.restent3s} % restent) : la première phrase ne dit pas assez vite ce qu'on va gagner.`);
  }

  if (r.dureeMoyenne !== null && ref.medDuree) {
    if (r.dureeMoyenne >= ref.medDuree * 1.25) phrases.push("On le regarde plus longtemps que tes autres Reels, le déroulé tient l'attention.");
    else if (r.dureeMoyenne <= ref.medDuree * 0.75) phrases.push("On le quitte plus vite que tes autres Reels : le milieu mérite d'être resserré.");
  }

  const tauxPartage = r.partages / Math.max(r.vues, 1);
  const tauxEnreg = r.enregistrements / Math.max(r.vues, 1);
  if (ref.medPartages && tauxPartage >= ref.medPartages * 1.5) phrases.push("Il a été beaucoup partagé : le message donne envie de l'envoyer à une amie.");
  if (ref.medEnreg && tauxEnreg >= ref.medEnreg * 1.5) phrases.push("Beaucoup d'enregistrements : c'est un contenu qu'on garde pour plus tard.");

  if (ageJours < 3) phrases.push("Il est tout récent, ses chiffres vont encore bouger.");
  else if (x >= 1.5) phrases.push("Garde cet angle et refais un Reel sur le même sujet avec une nouvelle accroche.");
  else if (x < 0.8) phrases.push("Teste ce même sujet dans un format qui marche chez toi, comme le duel avec ton clone.");

  return phrases.join(" ");
}

function exemple(erreur?: string): Stats {
  const reels: Reel[] = [...MES_REELS]
    .sort((a, b) => b.vues - a.vues)
    .map((r, i) => ({
      id: r.id,
      titre: r.titre,
      hook: r.hook,
      date: r.date,
      vues: r.vues,
      portee: null,
      partages: r.partages,
      enregistrements: r.enregistrements,
      commentaires: 0,
      dureeMoyenne: r.dureeMoyenne,
      restent3s: r.restent3s,
      foisNormale: r.vues / 22_300,
      explication: r.explication,
      bilan: i < 3 ? "bon" : "moyen",
      teinte: r.teinte,
      essai: false,
      statsIncompletes: false,
    }));
  return {
    source: "exemple",
    erreur,
    majLe: DERNIERE_MAJ.statistiques,
    profil: { username: PROFIL.username, abonnes: PROFIL.abonnes },
    reels,
    abonnesParJour: ABONNES_PAR_JOUR,
    nouveauxAbonnes30j: PROFIL.nouveauxAbonnes30j,
    vues30j: PROFIL.vuesCumulees30j,
    reels30j: PROFIL.reels30j,
    essais: { nb: 0, medianeVues: 0, medianeClassiques: 0 },
  };
}
