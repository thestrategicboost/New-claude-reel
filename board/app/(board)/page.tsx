import Link from "next/link";
import PageHead, { BandeauExemple } from "@/components/PageHead";
import Thumb from "@/components/Thumb";
import BarChart from "@/components/BarChart";
import { ABONNES_PAR_JOUR, DERNIERE_MAJ, MES_REELS, PROFIL, REELS_WINNERS, ratioNormale } from "@/lib/sample-data";
import { compact, dateCourte, entier, ratioTexte } from "@/lib/format";

export default function VueEnsemble() {
  const top = [...MES_REELS].sort((a, b) => b.vues - a.vues);
  const meilleur = top[0];
  const winners = [...REELS_WINNERS].sort((a, b) => ratioNormale(b) - ratioNormale(a)).slice(0, 4);

  return (
    <>
      <PageHead
        eyebrow="Vue d'ensemble"
        titre="Bonjour Maé"
        accent="on avance ensemble"
        sous={`${entier(PROFIL.vuesCumulees30j)} vues sur tes ${PROFIL.reels30j} derniers Reels et ${entier(PROFIL.nouveauxAbonnes30j)} nouvelles abonnées en 30 jours.`}
        maj={DERNIERE_MAJ.statistiques}
      />
      <BandeauExemple />

      <section className="grid g-4">
        <div className="tile tile-sable">
          <span className="tile-deco" />
          <span className="tile-label">Abonnées</span>
          <span className="tile-valeur">{entier(PROFIL.abonnes)}</span>
          <span className="tile-detail">au 8 déc.</span>
        </div>
        <div className="tile tile-greige">
          <span className="tile-deco" />
          <span className="tile-label">Vues cumulées sur tes Reels</span>
          <span className="tile-valeur">{compact(PROFIL.vuesCumulees30j)}</span>
          <span className="tile-detail">{PROFIL.reels30j} Reels sur 30 jours</span>
        </div>
        <div className="tile tile-caramel">
          <span className="tile-deco" />
          <span className="tile-label">Nouvelles abonnées</span>
          <span className="tile-valeur">+{entier(PROFIL.nouveauxAbonnes30j)}</span>
          <span className="tile-detail">sur 30 jours</span>
        </div>
        <div className="tile tile-or">
          <span className="tile-label">Ton meilleur Reel</span>
          <span className="tile-valeur">{compact(meilleur.vues)}</span>
          <span className="tile-detail" style={{ color: "var(--texte-doux)" }}>
            « {meilleur.titre} » · {dateCourte(meilleur.date)}
          </span>
        </div>
      </section>

      <section className="grid g-2" style={{ marginTop: 22 }}>
        <div className="card">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 16 }}>
            <div>
              <div className="card-titre">Tes Reels qui marchent le mieux</div>
              <div className="card-sous">Classés par vues, 30 derniers jours</div>
            </div>
            <Link href="/statistiques" className="btn btn-ligne btn-s">Tous mes Reels →</Link>
          </div>
          <div className="reel-row quatre">
            {top.slice(0, 4).map((r) => (
              <div className="reel" key={r.id}>
                <Thumb vues={r.vues} teinte={r.teinte} badge={`${r.restent3s} % restent`} />
                <div>
                  <div className="reel-titre">{r.format}</div>
                  <div className="reel-meta">{dateCourte(r.date)} · regardé {r.dureeMoyenne.toLocaleString("fr-FR")} s</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 16 }}>
            <div>
              <div className="card-titre">Ce qui cartonne chez tes concurrentes</div>
              <div className="card-sous">Classé par écart à leur normale, pas par vues brutes</div>
            </div>
            <Link href="/reels-winners" className="btn btn-ligne btn-s">Tous les winners →</Link>
          </div>
          <div className="reel-row quatre">
            {winners.map((w) => (
              <div className="reel" key={w.id}>
                <Thumb vues={w.vues} teinte={w.teinte} badge={ratioTexte(ratioNormale(w))} badgeOr />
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
          <BarChart data={ABONNES_PAR_JOUR} />
        </div>
        <div className="prochain-test">
          <div className="eyebrow">Ton prochain test</div>
          <h3>Reprends le sujet « vues qui stagnent » en duel avec ton clone.</h3>
          <p>
            Tes duels gardent 71 % des gens après 3 secondes, contre 44 % pour ce sujet filmé face caméra. Même sujet,
            meilleur format : c'est le test le plus rentable de ta semaine.
          </p>
          <Link href="/studio" className="btn btn-or btn-s" style={{ marginTop: 18 }}>Ouvrir dans le Studio</Link>
        </div>
      </section>
    </>
  );
}
