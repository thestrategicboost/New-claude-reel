"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Thumb from "@/components/Thumb";
import { CONCURRENTES, REELS_WINNERS, TENDANCES_THEMES, ratioNormale, type Format } from "@/lib/sample-data";
import { compact, dateCourte, ratioTexte } from "@/lib/format";

const FORMATS: (Format | "Tous")[] = ["Tous", "Duel avec mon clone", "How-to", "Liste numérotée", "Face caméra", "Storytelling"];

export default function Winners() {
  const [onglet, setOnglet] = useState<"top" | "themes">("top");
  const [tri, setTri] = useState<"ratio" | "vues">("ratio");
  const [format, setFormat] = useState<(typeof FORMATS)[number]>("Tous");
  const [compte, setCompte] = useState<string>("Tous");
  const [langue, setLangue] = useState<"Toutes" | "FR" | "EN">("Toutes");

  const liste = useMemo(() => {
    return REELS_WINNERS.filter((w) => format === "Tous" || w.format === format)
      .filter((w) => compte === "Tous" || w.compte === compte)
      .filter((w) => langue === "Toutes" || CONCURRENTES.find((c) => c.username === w.compte)?.langue === langue)
      .sort((a, b) => (tri === "ratio" ? ratioNormale(b) - ratioNormale(a) : b.vues - a.vues));
  }, [tri, format, compte, langue]);

  return (
    <>
      <div className="filters">
        <button className={`chip${onglet === "top" ? " on" : ""}`} onClick={() => setOnglet("top")}>Top vidéos</button>
        <button className={`chip${onglet === "themes" ? " on" : ""}`} onClick={() => setOnglet("themes")}>Thèmes gagnants</button>
        <span className="spacer" />
        <span className="muted" style={{ fontSize: 12 }}>{CONCURRENTES.length} comptes surveillés</span>
      </div>

      {onglet === "themes" ? (
        <div className="card" style={{ maxWidth: 720 }}>
          <div className="card-titre">Les thèmes qui reviennent dans les Reels viraux</div>
          <div className="card-sous" style={{ marginBottom: 10 }}>Sur les 30 derniers jours, tous comptes confondus</div>
          {TENDANCES_THEMES.map((t) => (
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
              <option value="Tous">Tous les comptes ({CONCURRENTES.length})</option>
              {CONCURRENTES.map((c) => (
                <option key={c.username} value={c.username}>@{c.username}</option>
              ))}
            </select>
          </div>

          {liste.length === 0 ? (
            <div className="card muted">Aucun Reel viral pour ce filtre sur les 30 derniers jours.</div>
          ) : (
            <div className="winners">
              {liste.map((w) => {
                const c = CONCURRENTES.find((x) => x.username === w.compte)!;
                return (
                  <article className="card winner" key={w.id}>
                    <Thumb vues={w.vues} teinte={w.teinte} badge={ratioTexte(ratioNormale(w))} badgeOr />
                    <div className="row">
                      <span className="pill pill-sable">{w.format}</span>
                      <span className="pill pill-greige">{c.langue}</span>
                      <span className="spacer" />
                      <span className="reel-meta">{w.duree} s</span>
                    </div>
                    <div>
                      <div className="hook-citation">« {w.hook} »</div>
                      {w.hookFr && <div className="hook-trad">{w.hookFr}</div>}
                    </div>
                    <div className="reel-meta">
                      @{w.compte} · {dateCourte(w.date)} · {compact(w.vues)} vues pour une normale de {compact(c.medianeVues)}
                    </div>
                    <details className="pourquoi">
                      <summary>Pourquoi ça marche</summary>
                      <p>{w.pourquoi}</p>
                    </details>
                    <Link href={`/studio?refaire=${w.id}`} className="btn btn-sombre" style={{ marginTop: "auto" }}>
                      Refaire ce Reel
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </>
  );
}
