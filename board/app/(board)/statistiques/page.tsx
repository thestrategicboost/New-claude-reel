import Link from "next/link";
import PageHead, { BandeauStats } from "@/components/PageHead";
import Thumb from "@/components/Thumb";
import BarChart from "@/components/BarChart";
import CopyButton from "@/components/CopyButton";
import { AUDIT_PROFIL } from "@/lib/sample-data";
import { getStats, type Stats } from "@/lib/stats";
import { compact, dateCourte, entier } from "@/lib/format";

export const metadata = { title: "Mes statistiques · Board TSB" };
export const dynamic = "force-dynamic";
export const maxDuration = 60; // la première lecture de tous tes Reels peut prendre quelques secondes

export default async function Statistiques({ searchParams }: { searchParams: Promise<{ vue?: string; type?: string }> }) {
  const { vue, type } = await searchParams;
  const profil = vue === "profil";
  const stats = await getStats();

  return (
    <>
      <PageHead
        eyebrow="Mon Instagram"
        titre="Mes statistiques"
        sous="Chacun de tes Reels analysé, avec une explication simple de ce qui a marché ou non. Et l'audit de ton profil."
        maj={stats.majLe}
        majReel={stats.source === "instagram"}
      />
      <BandeauStats source={stats.source} erreur={stats.erreur} />

      <div className="filters">
        <Link href="/statistiques" className={`chip${!profil ? " on" : ""}`}>Mes Reels</Link>
        <Link href="/statistiques?vue=profil" className={`chip${profil ? " on" : ""}`}>Mon profil</Link>
      </div>

      {profil ? <AuditProfil /> : <MesReels stats={stats} type={type === "essai" || type === "classique" ? type : "tous"} />}
    </>
  );
}

function MesReels({ stats, type }: { stats: Stats; type: "tous" | "essai" | "classique" }) {
  const tous = stats.reels.filter((r) => (type === "tous" ? true : type === "essai" ? r.essai : !r.essai));
  const reels = tous.slice(0, 60);
  const { essais } = stats;
  const totalVues = tous.reduce((s, r) => s + r.vues, 0);
  const avecRetention = tous.filter((r) => r.restent3s !== null);
  const moyRestent = avecRetention.length
    ? Math.round(avecRetention.reduce((s, r) => s + (r.restent3s ?? 0), 0) / avecRetention.length)
    : null;
  const durees = tous.map((r) => r.dureeMoyenne).filter((d): d is number => d !== null).sort((a, b) => a - b);
  const medDuree = durees.length ? durees[Math.floor(durees.length / 2)] : null;

  return (
    <>
      <section className="grid g-4">
        <div className="tile tile-sable">
          <span className="tile-deco" />
          <span className="tile-label">Vues cumulées</span>
          <span className="tile-valeur">{entier(totalVues)}</span>
          <span className="tile-detail">sur tes {tous.length} Reels</span>
        </div>
        <div className="tile tile-greige">
          <span className="tile-deco" />
          <span className="tile-label">Restent après 3 s</span>
          <span className="tile-valeur">{moyRestent !== null ? `${moyRestent} %` : "–"}</span>
          <span className="tile-detail">{moyRestent !== null ? "en moyenne par Reel" : "Instagram ne donne pas encore ce chiffre"}</span>
        </div>
        <div className="tile tile-caramel">
          <span className="tile-deco" />
          <span className="tile-label">Durée regardée</span>
          <span className="tile-valeur">{medDuree !== null ? `${medDuree.toLocaleString("fr-FR")} s` : "–"}</span>
          <span className="tile-detail">médiane par lecture</span>
        </div>
        <div className="tile tile-sombre">
          <span className="tile-deco" />
          <span className="tile-label">Abonnées</span>
          <span className="tile-valeur">{entier(stats.profil.abonnes)}</span>
          <span className="tile-detail">+{entier(stats.nouveauxAbonnes30j)} en 30 jours</span>
        </div>
      </section>

      <div className="card" style={{ marginTop: 22 }}>
        <div className="card-titre">Abonnées gagnées par jour</div>
        <div className="card-sous" style={{ marginBottom: 8 }}>Les pics correspondent aux jours où un Reel a décollé</div>
        {stats.abonnesParJour.length ? (
          <BarChart data={stats.abonnesParJour} height={200} />
        ) : (
          <p className="muted" style={{ fontSize: 13 }}>Instagram n'a pas encore renvoyé ce chiffre. Il apparaîtra à la prochaine mise à jour.</p>
        )}
      </div>

      {essais.nb > 0 && (
        <div className="card" style={{ marginTop: 22 }}>
          <div className="card-titre">Tes Reels d'essai</div>
          <div className="card-sous" style={{ marginBottom: 14 }}>
            Montrés d'abord à des gens qui ne te suivent pas : ils te disent quels sujets attirent de nouvelles abonnées
          </div>
          <div className="metrics" style={{ marginTop: 0 }}>
            <div className="metric"><b>{essais.nb}</b><span>Reels d'essai</span></div>
            <div className="metric"><b>{compact(essais.medianeVues)}</b><span>vues habituelles en essai</span></div>
            <div className="metric"><b>{compact(essais.medianeClassiques)}</b><span>vues habituelles en classique</span></div>
          </div>
          {essais.meilleur && (
            <p style={{ margin: "14px 0 0", fontSize: 13.5 }}>
              Ton meilleur essai : « {essais.meilleur.titre} », avec {compact(essais.meilleur.vues)} vues.
              {essais.meilleur.vues > essais.medianeClassiques * 1.5 && " Il a fait mieux que tes Reels classiques : publie-le aussi pour tes abonnées, ou refais-en une version."}
            </p>
          )}
        </div>
      )}

      <div className="section-head">
        <h2 className="section-title">Tes Reels, du plus vu au moins vu</h2>
        {tous.length > reels.length && (
          <span className="muted" style={{ fontSize: 12 }}>Les {reels.length} plus vus sur {tous.length}</span>
        )}
        {moyRestent !== null && (
          <span className="muted" style={{ fontSize: 12 }}>
            <span className="pill pill-or">70 % et plus</span>&nbsp; restent après 3 s = très bonne accroche
          </span>
        )}
      </div>

      {essais.nb > 0 && (
        <div className="filters">
          <Link href="/statistiques" className={`chip${type === "tous" ? " on" : ""}`}>Tous</Link>
          <Link href="/statistiques?type=classique" className={`chip${type === "classique" ? " on" : ""}`}>Classiques</Link>
          <Link href="/statistiques?type=essai" className={`chip${type === "essai" ? " on" : ""}`}>Essais ({essais.nb})</Link>
        </div>
      )}

      <div className="reel-list">
        {reels.map((r, i) => (
          <article className="card reel-line" key={r.id}>
            <div className={`rang${i === 0 ? " top" : ""}`}>{i + 1}</div>
            <Thumb vues={r.vues} teinte={r.teinte} src={r.miniature} lien={r.permalink} />
            <div>
              <div className="row">
                <span className={`pill ${r.foisNormale >= 1.5 ? "pill-or" : "pill-sable"}`}>
                  {r.foisNormale.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}× ta normale
                </span>
                {r.essai && <span className="pill pill-sombre">Essai</span>}
                <span className="spacer" />
                <span className="reel-meta">Publié le {dateCourte(r.date)}</span>
              </div>
              <h3 style={{ fontSize: 15.5, marginTop: 10 }}>{r.titre}</h3>
              {r.hook && r.hook !== r.titre && (
                <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>« {r.hook} »</div>
              )}
              <div className="metrics">
                <div className="metric"><b>{compact(r.vues)}</b><span>vues</span></div>
                {r.restent3s !== null && (
                  <div className="metric">
                    <b>{r.restent3s} %</b>
                    <span>restent après 3 s</span>
                    <div className="barre"><i className={r.restent3s >= 60 ? "bon" : ""} style={{ width: `${r.restent3s}%` }} /></div>
                  </div>
                )}
                {r.dureeMoyenne !== null && (
                  <div className="metric"><b>{r.dureeMoyenne.toLocaleString("fr-FR")} s</b><span>regardé en moyenne</span></div>
                )}
                {r.portee !== null && <div className="metric"><b>{compact(r.portee)}</b><span>comptes touchés</span></div>}
                <div className="metric"><b>{compact(r.partages)}</b><span>partages</span></div>
                <div className="metric"><b>{compact(r.enregistrements)}</b><span>enregistrements</span></div>
              </div>
              <div className="explication">
                <strong>{r.bilan === "bon" ? "Pourquoi ça a marché. " : "Pourquoi ça a moins marché. "}</strong>
                {r.explication}
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function AuditProfil() {
  const { score, total, items } = AUDIT_PROFIL;
  return (
    <div className="card">
      <div className="audit-score">
        <div>
          <div className="card-titre" style={{ fontSize: 17 }}>
            {score} sur {total} éléments de ton profil sont au point
          </div>
          <div className="card-sous">Commence par les points « À améliorer », du plus important au plus rapide.</div>
        </div>
        <span className="spacer" />
        <div className="segments" aria-label={`${score} sur ${total}`}>
          {Array.from({ length: total }).map((_, i) => (
            <i key={i} className={i < score ? "ok" : ""} />
          ))}
        </div>
      </div>
      <div style={{ marginTop: 18 }}>
        {items.map((it, i) => (
          <div className="audit-item" key={it.element}>
            <div>
              <div className="row">
                <span className="pill pill-sombre">{i + 1}</span>
                <strong style={{ fontSize: 14.5 }}>{it.element}</strong>
                <span className={`pill ${it.statut === "À garder" ? "pill-or" : it.statut === "Manquant" ? "pill-ligne" : "pill-sable"}`}>{it.statut}</span>
              </div>
              <div className="eyebrow" style={{ marginTop: 12, fontSize: 9.5 }}>Aujourd'hui</div>
              <p style={{ margin: 0, color: "var(--texte-doux)", fontSize: 13 }}>{it.constat}</p>
            </div>
            <div className="propose">
              <div className="propose-label">Ce que je te propose</div>
              {it.proposition}
              {it.copiable && (
                <div className="copiable">
                  <span>{it.copiable}</span>
                  <CopyButton texte={it.copiable} />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="muted" style={{ fontSize: 12, marginTop: 8 }}>
        Audit d'exemple pour l'instant. Posts épinglés et highlights : Instagram ne les donne pas aux outils externes, tu pourras bientôt déposer une capture de ton profil pour que l'audit soit complet.
      </p>
    </div>
  );
}
