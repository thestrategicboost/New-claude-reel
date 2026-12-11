import Link from "next/link";
import PageHead, { BandeauStats } from "@/components/PageHead";
import Thumb from "@/components/Thumb";
import BarChart from "@/components/BarChart";
import { REELS_WINNERS, ratioNormale } from "@/lib/sample-data";
import { getStats } from "@/lib/stats";
import { lireVeille } from "@/lib/veille";
import { compact, dateCourte, entier, ratioTexte } from "@/lib/format";

export const dynamic = "force-dynamic";
export const maxDuration = 60; // la première lecture de tous tes Reels peut prendre quelques secondes

export default async function VueEnsemble() {
  const [stats, veille] = await Promise.all([getStats(), lireVeille()]);
  const il30j = Date.now() - 30 * 86400_000;
  const recents = stats.reels.filter((r) => new Date(r.date).getTime() >= il30j);
  const top = recents.length >= 4 ? recents : stats.reels;
  const meilleur = top[0];
  const auJour = new Date(stats.majLe).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" });
  const winners =
    veille.source === "veille"
      ? veille.winners.slice(0, 4)
      : [...REELS_WINNERS]
          .sort((a, b) => ratioNormale(b) - ratioNormale(a))
          .slice(0, 4)
          .map((w) => ({ ...w, ratio: ratioNormale(w), miniature: undefined, url: undefined }));

  return (
    <>
      <PageHead
        eyebrow="Vue d'ensemble"
        titre="Bonjour Maé"
        accent="on avance ensemble"
        sous={`${entier(stats.vues30j)} vues et ${entier(stats.nouveauxAbonnes30j)} nouvelles abonnées sur les 30 derniers jours.`}
        maj={stats.majLe}
        majReel={stats.source === "instagram"}
      />
      <BandeauStats source={stats.source} erreur={stats.erreur} />

      <section className="grid g-4">
        <div className="tile tile-sable">
          <span className="tile-deco" />
          <span className="tile-label">Abonnées</span>
          <span className="tile-valeur">{entier(stats.profil.abonnes)}</span>
          <span className="tile-detail">au {auJour}</span>
        </div>
        <div className="tile tile-greige">
          <span className="tile-deco" />
          <span className="tile-label">Vues sur 30 jours</span>
          <span className="tile-valeur">{compact(stats.vues30j)}</span>
          <span className="tile-detail">{stats.reels30j} Reels publiés sur la période</span>
        </div>
        <div className="tile tile-caramel">
          <span className="tile-deco" />
          <span className="tile-label">Nouvelles abonnées</span>
          <span className="tile-valeur">+{entier(stats.nouveauxAbonnes30j)}</span>
          <span className="tile-detail">sur 30 jours</span>
        </div>
        <div className="tile tile-or">
          <span className="tile-label">Ton meilleur Reel</span>
          <span className="tile-valeur">{meilleur ? compact(meilleur.vues) : "–"}</span>
          {meilleur && (
            <span className="tile-detail" style={{ color: "var(--texte-doux)" }}>
              « {meilleur.titre} » · {dateCourte(meilleur.date)}
            </span>
          )}
        </div>
      </section>

      <section className="grid g-2" style={{ marginTop: 22 }}>
        <div className="card">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 16 }}>
            <div>
              <div className="card-titre">Tes Reels qui marchent le mieux</div>
              <div className="card-sous">Classés par vues{top === recents ? ", 30 derniers jours" : ""}</div>
            </div>
            <Link href="/statistiques" className="btn btn-ligne btn-s">Tous mes Reels →</Link>
          </div>
          <div className="reel-row quatre">
            {top.slice(0, 4).map((r) => (
              <div className="reel" key={r.id}>
                <Thumb
                  vues={r.vues}
                  teinte={r.teinte}
                  src={r.miniature}
                  lien={r.permalink}
                  badge={r.restent3s !== null ? `${r.restent3s} % restent` : r.foisNormale >= 1.5 ? `${Math.round(r.foisNormale * 10) / 10}× ta normale` : undefined}
                />
                <div>
                  <div className="reel-titre">{r.titre}</div>
                  <div className="reel-meta">
                    {dateCourte(r.date)}
                    {r.dureeMoyenne !== null && ` · regardé ${r.dureeMoyenne.toLocaleString("fr-FR")}\u00a0s`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 16 }}>
            <div>
              <div className="card-titre">Ce qui cartonne chez tes concurrentes</div>
              <div className="card-sous">
                {veille.source === "veille"
                  ? `Les plus gros écarts à leur normale · 45 derniers jours`
                  : `Exemples pour l'instant · ${veille.raison ?? ""}`}
              </div>
            </div>
            <Link href="/reels-winners" className="btn btn-ligne btn-s">Tous les winners →</Link>
          </div>
          <div className="reel-row quatre">
            {winners.map((w) => (
              <div className="reel" key={w.id}>
                <Thumb vues={w.vues} teinte={w.teinte} badge={ratioTexte(w.ratio)} badgeOr src={w.miniature} lien={w.url} />
                <div>
                  <div className="reel-titre">{w.hookFr ?? w.hook}</div>
                  <div className="reel-meta">@{w.compte} · {dateCourte(w.date)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid g-2-1" style={{ marginTop: 22 }}>
        <div className="card">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 8 }}>
            <div>
              <div className="card-titre">Abonnées gagnées par jour</div>
              <div className="card-sous">30 derniers jours · le meilleur jour en or</div>
            </div>
          </div>
          {stats.abonnesParJour.length ? (
            <BarChart data={stats.abonnesParJour} />
          ) : (
            <p className="muted" style={{ fontSize: 13 }}>Instagram n'a pas encore renvoyé ce chiffre. Il apparaîtra à la prochaine mise à jour.</p>
          )}
        </div>
        <ProchainTest stats={stats} />
      </section>
    </>
  );
}

function ProchainTest({ stats }: { stats: Awaited<ReturnType<typeof getStats>> }) {
  const champion = [...stats.reels].sort((a, b) => b.foisNormale - a.foisNormale)[0];
  return (
    <div className="prochain-test">
      <div className="eyebrow">Ton prochain test</div>
      {champion ? (
        <>
          <h3>Refais l'angle de « {champion.titre} » avec une nouvelle accroche.</h3>
          <p>
            Ce Reel a fait {champion.foisNormale.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} fois tes vues habituelles. Le sujet a
            prouvé qu'il plaît : garde le fond, change la première phrase et le format, par exemple en duel avec ton clone.
          </p>
        </>
      ) : (
        <h3>Publie ton prochain Reel, je te dirai quoi tester ensuite.</h3>
      )}
      <Link href="/studio" className="btn btn-or btn-s" style={{ marginTop: 18 }}>Ouvrir dans le Studio</Link>
    </div>
  );
}
