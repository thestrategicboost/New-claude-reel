"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Thumb from "@/components/Thumb";
import type { FormatVeille, Winner } from "@/lib/veille";
import { compact, dateCourte, ratioTexte } from "@/lib/format";

const FORMATS: (FormatVeille | "Tous")[] = ["Tous", "Duel avec mon clone", "How-to", "Liste numérotée", "Face caméra", "Storytelling"];

type Compte = { username: string; langue: "FR" | "EN"; mediane: number | null };

export default function Winners({ winners, comptes, reel }: { winners: Winner[]; comptes: Compte[]; reel: boolean }) {
  const [onglet, setOnglet] = useState<"top" | "themes">("top");
  const [tri, setTri] = useState<"ratio" | "vues">("ratio");
  const [format, setFormat] = useState<(typeof FORMATS)[number]>("Tous");
  const [compte, setCompte] = useState<string>("Tous");
  const [langue, setLangue] = useState<"Toutes" | "FR" | "EN">("Toutes");

  const liste = useMemo(() => {
    return winners
      .filter((w) => format === "Tous" || w.format === format)
      .filter((w) => compte === "Tous" || w.compte === compte)
      .filter((w) => langue === "Toutes" || w.langue === langue)
      .sort((a, b) => (tri === "ratio" ? b.ratio - a.ratio : b.vues - a.vues));
  }, [winners, tri, format, compte, langue]);

  // Formats gagnants : combien de Reels viraux par format, et à combien de fois la normale en moyenne
  const themes = useMemo(() => {
    const m = new Map<string, { n: number; somme: number }>();
    for (const w of winners.filter((x) => x.ratio >= 2)) {
      const e = m.get(w.format) ?? { n: 0, somme: 0 };
      e.n++;
      e.somme += w.ratio;
      m.set(w.format, e);
    }
    return [...m.entries()]
      .map(([theme, e]) => ({ theme, reels: e.n, ratioMoyen: Math.round(e.somme / e.n) }))
      .sort((a, b) => b.reels - a.reels || b.ratioMoyen - a.ratioMoyen);
  }, [winners]);

  return (
    <>
      <div className="filters">
        <button className={`chip${onglet === "top" ? " on" : ""}`} onClick={() => setOnglet("top")}>Top vidéos</button>
        <button className={`chip${onglet === "themes" ? " on" : ""}`} onClick={() => setOnglet("themes")}>Formats gagnants</button>
        <span className="spacer" />
        <span className="muted" style={{ fontSize: 12 }}>{comptes.length} comptes surveillés</span>
      </div>

      {onglet === "themes" ? (
        <div className="card" style={{ maxWidth: 720 }}>
          <div className="card-titre">Les formats qui reviennent dans les Reels viraux</div>
          <div className="card-sous" style={{ marginBottom: 10 }}>Reels à 2× leur normale ou plus, sur les 45 derniers jours, tous comptes confondus</div>
          {themes.length === 0 && <div className="muted">Pas encore assez de Reels viraux pour en tirer une tendance.</div>}
          {themes.map((t) => (
            <div className="tendance" key={t.theme}>
              <strong>{t.theme}</strong>
              <span className="row">
                <span className="muted">{t.reels} Reels</span>
                <span className="pill pill-or">{t.ratioMoyen}× en moyenne</span>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="filters">
            <span className="label">Trier</span>
            <button className={`chip${tri === "ratio" ? " on" : ""}`} onClick={() => setTri("ratio")}>Fois sa normale</button>
            <button className={`chip${tri === "vues" ? " on" : ""}`} onClick={() => setTri("vues")}>Vues brutes</button>
            <span style={{ width: 14 }} />
            <span className="label">Langue</span>
            {(["Toutes", "FR", "EN"] as const).map((l) => (
              <button key={l} className={`chip${langue === l ? " on" : ""}`} onClick={() => setLangue(l)}>{l}</button>
            ))}
          </div>
          <div className="filters">
            <span className="label">Format</span>
            {FORMATS.map((f) => (
              <button key={f} className={`chip${format === f ? " on" : ""}`} onClick={() => setFormat(f)}>{f}</button>
            ))}
          </div>
          <div className="filters">
            <span className="label">Compte</span>
            <select className="select" value={compte} onChange={(e) => setCompte(e.target.value)} aria-label="Filtrer par compte">
              <option value="Tous">Tous les comptes ({comptes.length})</option>
              {comptes.map((c) => (
                <option key={c.username} value={c.username}>@{c.username}</option>
              ))}
            </select>
          </div>

          {liste.length === 0 ? (
            <div className="card muted">Aucun Reel viral pour ce filtre sur les 45 derniers jours.</div>
          ) : (
            <div className="winners">
              {liste.map((w) => (
                <article className="card winner" key={w.id}>
                  <Thumb
                    vues={w.vues}
                    teinte={w.teinte}
                    badge={ratioTexte(w.ratio)}
                    badgeOr
                    src={w.miniature}
                    lien={reel ? w.url : undefined}
                  />
                  <div className="row">
                    <span className="pill pill-sable">{w.format}</span>
                    <span className="pill pill-greige">{w.langue}</span>
                    <span className="spacer" />
                    {w.duree != null && <span className="reel-meta">{Math.round(w.duree)} s</span>}
                  </div>
                  <div>
                    <div className="hook-citation">« {w.hook} »</div>
                    {w.hookFr && <div className="hook-trad">{w.hookFr}</div>}
                  </div>
                  <div className="reel-meta">
                    @{w.compte} · {dateCourte(w.date)} · {compact(w.vues)} vues pour une normale de {compact(w.mediane)}
                  </div>
                  <details className="pourquoi">
                    <summary>Pourquoi ça marche</summary>
                    <p>{w.pourquoi}</p>
                  </details>
                  <Link href={`/studio?refaire=${w.id}`} className="btn btn-sombre" style={{ marginTop: "auto" }}>
                    Refaire ce Reel
                  </Link>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
