import PageHead, { BandeauExemple } from "@/components/PageHead";
import Winners from "./Winners";
import { CONCURRENTES, REELS_WINNERS, ratioNormale } from "@/lib/sample-data";
import { lireVeille, type Winner } from "@/lib/veille";

export const metadata = { title: "Reels winners · Board TSB" };
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function exemples(): Winner[] {
  return REELS_WINNERS.map((w) => {
    const c = CONCURRENTES.find((x) => x.username === w.compte)!;
    return {
      id: w.id,
      compte: w.compte,
      langue: c.langue,
      date: w.date,
      vues: w.vues,
      mediane: c.medianeVues,
      ratio: ratioNormale(w),
      hook: w.hook,
      hookFr: w.hookFr,
      format: w.format as Winner["format"],
      duree: w.duree,
      pourquoi: w.pourquoi,
      teinte: w.teinte,
    };
  });
}

export default async function ReelsWinners() {
  const v = await lireVeille();
  const reel = v.source === "veille";
  const comptes = v.comptes.length
    ? v.comptes
    : CONCURRENTES.map((c) => ({ username: c.username, langue: c.langue, mediane: c.medianeVues }));
  return (
    <>
      <PageHead
        eyebrow="Veille"
        titre="Reels winners"
        sous="Les Reels de tes concurrentes qui explosent leur propre normale. Un Reel à « 45× sa normale » a fait 45 fois plus de vues que d'habitude pour ce compte. La veille tourne seule tous les 2 jours."
        maj={v.majLe}
        majVeille
        majLibelle={v.enCours ? "Veille en cours…" : "Aucune veille pour l'instant"}
      />
      {!reel && <BandeauExemple texte={`Exemples pour montrer le rendu. ${v.raison ?? ""}`} />}
      {reel && v.enCours && <BandeauExemple texte="Une nouvelle veille est en cours. Les résultats arrivent dans quelques minutes." />}
      {v.dernierBilan && (
        <p className="muted" style={{ fontSize: 12, margin: "0 0 14px" }}>
          Dernière veille : {v.dernierBilan}
        </p>
      )}
      <Winners winners={reel ? v.winners : exemples()} comptes={comptes} reel={reel} />
    </>
  );
}
