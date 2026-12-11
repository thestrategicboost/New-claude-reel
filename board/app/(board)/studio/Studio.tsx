"use client";

import { useState } from "react";
import CopyButton from "@/components/CopyButton";
import {
  ETAPES,
  HOOKS_EXEMPLE,
  IDEES,
  REELS_WINNERS,
  SCRIPT_EXEMPLE,
  type EtapeStudio,
  type IdeeStudio,
} from "@/lib/sample-data";

export default function Studio({
  refaire,
  modele,
}: {
  refaire?: string;
  modele?: { compte: string; hook: string; format: string; pourquoi: string };
}) {
  const exemple = REELS_WINNERS.find((w) => w.id === refaire);
  const winner = modele ?? (exemple ? { compte: exemple.compte, hook: exemple.hookFr ?? exemple.hook, format: exemple.format, pourquoi: exemple.pourquoi } : undefined);
  const [idee, setIdee] = useState(
    winner
      ? `Refaire le Reel de @${winner.compte} : « ${winner.hook} » (${winner.format}), adapté à ma cible.`
      : "",
  );
  const [etape, setEtape] = useState<EtapeStudio>("Idée");
  const [phase, setPhase] = useState<"saisie" | "chargement" | "hooks" | "script">("saisie");
  const [hookChoisi, setHookChoisi] = useState(0);
  const [idees, setIdees] = useState<IdeeStudio[]>(IDEES);

  function generer() {
    setPhase("chargement");
    setTimeout(() => setPhase("hooks"), 900);
  }
  function ecrireScript() {
    setPhase("chargement");
    setTimeout(() => {
      setPhase("script");
      setEtape("Script");
    }, 900);
  }
  function statut(id: string, s: IdeeStudio["statut"]) {
    setIdees((l) => l.map((i) => (i.id === id ? { ...i, statut: s } : i)));
  }

  const idxEtape = ETAPES.indexOf(etape);
  const scriptTexte = [
    HOOKS_EXEMPLE[hookChoisi],
    ...SCRIPT_EXEMPLE.deroule.map((p) => `${p.plan}. ${p.texte}`),
    SCRIPT_EXEMPLE.recadrage,
    SCRIPT_EXEMPLE.action,
  ].join("\n\n");

  return (
    <>
      <div className="stepper" style={{ marginBottom: 22 }}>
        {ETAPES.map((e, i) => (
          <button
            key={e}
            className={`step${i === idxEtape ? " active" : i < idxEtape ? " done" : ""}`}
            onClick={() => setEtape(e)}
          >
            <span className="num">{i < idxEtape ? "✓" : i + 1}</span>
            {e === "Idée" ? "L'idée" : e === "Script" ? "Le script" : e === "Tournage" ? "Le tournage" : e === "Montage" ? "Le montage" : "La publication"}
          </button>
        ))}
      </div>

      <div className="grid g-2-1">
        <section className="card">
          {phase !== "script" ? (
            <>
              <div className="eyebrow">Étape 1 · Ton idée</div>
              <h2 className="section-title" style={{ marginBottom: 12 }}>De quoi tu veux parler ?</h2>
              {winner && (
                <div className="explication" style={{ marginBottom: 12 }}>
                  <strong>Inspiré de @{winner.compte}. </strong>
                  {winner.pourquoi}
                </div>
              )}
              <textarea
                className="input"
                rows={3}
                placeholder="Par exemple : les erreurs qui font fuir les visiteuses de ton profil"
                value={idee}
                onChange={(e) => setIdee(e.target.value)}
              />
              <div className="row" style={{ marginTop: 12 }}>
                <button className="btn btn-or" onClick={generer} disabled={phase === "chargement"}>
                  {phase === "chargement" ? "J'écris…" : "Générer 10 hooks"}
                </button>
                <span className="muted" style={{ fontSize: 12 }}>Format conseillé : duel avec ton clone</span>
              </div>

              {phase === "hooks" && (
                <div style={{ marginTop: 24 }}>
                  <div className="eyebrow">Tes 10 hooks</div>
                  <p className="muted" style={{ marginTop: 0, fontSize: 12.5 }}>Choisis celui qui te ressemble le plus.</p>
                  <div className="hooks">
                    {HOOKS_EXEMPLE.map((h, i) => (
                      <button key={i} className={`hook-opt${hookChoisi === i ? " on" : ""}`} onClick={() => setHookChoisi(i)}>
                        <span className="n">{i + 1}</span>
                        <span>{h}</span>
                      </button>
                    ))}
                  </div>
                  <div className="row" style={{ marginTop: 14 }}>
                    <button className="btn btn-sombre" onClick={ecrireScript}>Écrire le script avec ce hook</button>
                    <button className="btn btn-ligne" onClick={generer}>10 autres hooks</button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="row" style={{ justifyContent: "space-between", marginBottom: 16 }}>
                <div>
                  <div className="eyebrow">Étape 2 · Le script</div>
                  <h2 className="section-title">Ton script prêt à tourner</h2>
                </div>
                <div className="row">
                  <CopyButton texte={scriptTexte} label="Copier le script" />
                  <button className="btn btn-ligne btn-s" onClick={() => setPhase("hooks")}>Changer de hook</button>
                </div>
              </div>
              <div className="script-bloc">
                <div className="script-label">La première phrase</div>
                <div className="hook-citation" style={{ fontSize: 17 }}>« {HOOKS_EXEMPLE[hookChoisi]} »</div>
              </div>
              <div className="script-bloc">
                <div className="script-label">Le déroulé · {SCRIPT_EXEMPLE.duree}</div>
                {SCRIPT_EXEMPLE.deroule.map((p) => (
                  <div className="plan" key={p.plan}>
                    <b>{p.plan}</b>
                    <span>{p.texte}</span>
                  </div>
                ))}
              </div>
              <div className="script-bloc">
                <div className="script-label">Le recadrage</div>
                <div>{SCRIPT_EXEMPLE.recadrage}</div>
              </div>
              <div className="script-bloc">
                <div className="script-label">L'action</div>
                <div className="row">
                  <span>{SCRIPT_EXEMPLE.action}</span>
                  <span className="pill pill-or">Mot-clé {SCRIPT_EXEMPLE.motCle}</span>
                </div>
              </div>
              <div className="row" style={{ marginTop: 18 }}>
                <button className="btn btn-or" onClick={() => setEtape("Tournage")}>Je valide ce script</button>
                <button className="btn btn-ligne" onClick={ecrireScript}>Réécrire</button>
              </div>
            </>
          )}
        </section>

        <aside className="stack">
          <div className="card" style={{ padding: 18 }}>
            <div className="card-titre">Mes idées</div>
            <div className="card-sous" style={{ marginBottom: 12 }}>Valide celles qui te parlent, elles iront dans ta semaine</div>
            <div className="stack">
              {idees.map((i) => (
                <div key={i.id} className="idea" style={{ border: "1px solid var(--ligne)", borderRadius: 14, padding: 14, opacity: i.statut === "écartée" ? 0.5 : 1 }}>
                  <div className="row">
                    <span className="pill pill-sable">{i.format}</span>
                    <span className="pill pill-greige">{i.etape}</span>
                  </div>
                  <strong style={{ fontSize: 13.5 }}>{i.titre}</strong>
                  <span className="muted" style={{ fontSize: 12 }}>{i.source}</span>
                  <span style={{ fontSize: 12.5, color: "var(--texte-doux)" }}>{i.resume}</span>
                  {i.statut === "à valider" ? (
                    <div className="idea-actions">
                      <button className="btn btn-or btn-s" onClick={() => statut(i.id, "validée")}>Je valide cette idée</button>
                      <button className="btn btn-doux btn-s" onClick={() => statut(i.id, "écartée")}>Pas pour moi</button>
                    </div>
                  ) : (
                    <span className={`pill ${i.statut === "validée" ? "pill-or" : "pill-ligne"}`} style={{ alignSelf: "flex-start" }}>
                      {i.statut === "validée" ? "Validée" : "Écartée"}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
