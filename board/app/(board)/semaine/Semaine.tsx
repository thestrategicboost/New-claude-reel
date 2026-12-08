"use client";

import { useState } from "react";
import { PLANNING, SEMAINE_DEBUT, STATUTS, type CartePlanning, type StatutPlanning } from "@/lib/sample-data";

const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const CLASSE: Record<StatutPlanning, string> = {
  "Idée validée": "st-idee",
  Tourné: "st-tourne",
  Monté: "st-monte",
  Programmé: "st-programme",
  Publié: "st-publie",
};
const FOND: Record<StatutPlanning, string> = {
  "Idée validée": "var(--greige-100)",
  Tourné: "var(--sable-100)",
  Monté: "var(--caramel-100)",
  Programmé: "var(--greige-50)",
  Publié: "var(--sable-50)",
};

export default function Semaine() {
  const [cartes, setCartes] = useState<CartePlanning[]>(PLANNING);
  const [info, setInfo] = useState<string | null>(null);
  const debut = new Date(SEMAINE_DEBUT + "T12:00:00");
  const aujourdHui = 1; // mardi 8 déc. dans les données d'exemple

  function avancer(id: string) {
    setCartes((l) =>
      l.map((c) => {
        if (c.id !== id) return c;
        const i = STATUTS.indexOf(c.statut);
        return { ...c, statut: STATUTS[Math.min(i + 1, STATUTS.length - 2)] }; // « Publié » est automatique
      }),
    );
  }

  const total = (s: StatutPlanning) => cartes.filter((c) => STATUTS.indexOf(c.statut) >= STATUTS.indexOf(s)).length;

  return (
    <>
      <div className="row" style={{ marginBottom: 16 }}>
        <h2 className="section-title">
          Semaine du {debut.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}
        </h2>
        <span className="spacer" />
        <button className="btn btn-ligne btn-s">← Semaine précédente</button>
        <button className="btn btn-ligne btn-s">Semaine suivante →</button>
        <button className="btn btn-or btn-s" onClick={() => setInfo("Le bouton « Remplir ma semaine » te proposera 7 idées équilibrées dès l'étape 5.")}>
          ✦ Remplir ma semaine
        </button>
      </div>
      {info && <p className="maj-msg" style={{ textAlign: "left", marginTop: -6, marginBottom: 14 }}>{info}</p>}

      <div className="compteurs">
        {STATUTS.map((s) => (
          <div className="compteur" key={s} style={{ background: FOND[s], border: s === "Publié" ? "1px solid rgba(206,157,68,.4)" : "1px solid var(--ligne)" }}>
            <b>{s === "Idée validée" ? cartes.length : total(s)}</b>
            <span>{s === "Idée validée" ? "idées validées" : s === "Publié" ? "publiés sur 7" : s.toLowerCase() + "s"}</span>
          </div>
        ))}
      </div>

      <div className="week">
        {JOURS.map((nom, j) => {
          const d = new Date(debut);
          d.setDate(debut.getDate() + j);
          const duJour = cartes.filter((c) => c.jour === j);
          return (
            <div className={`day${j === aujourdHui ? " today" : ""}`} key={nom}>
              <div className="day-head">
                <span className="day-name">{nom}</span>
                <span className="day-date">{d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span>
              </div>
              {duJour.map((c) => (
                <div className="slot" key={c.id}>
                  <div className="slot-heure">
                    {c.heure}
                    <span className={`pill ${CLASSE[c.statut]}`}>{c.statut}</span>
                  </div>
                  <div className="slot-titre">{c.titre}</div>
                  <div className="row" style={{ gap: 6 }}>
                    <span className="reel-meta">{c.format}</span>
                    {c.motCle && <span className="pill pill-ligne" style={{ fontSize: 9.5 }}>{c.motCle}</span>}
                  </div>
                  {c.statut !== "Publié" && c.statut !== "Programmé" && (
                    <button className="btn btn-doux btn-s" style={{ alignSelf: "flex-start", fontSize: 11 }} title="Passer à l'étape suivante" onClick={() => avancer(c.id)}>
                      {STATUTS[STATUTS.indexOf(c.statut) + 1]} →
                    </button>
                  )}
                </div>
              ))}
              {duJour.length === 0 && <button className="slot-vide">+ Ajouter une idée validée</button>}
            </div>
          );
        })}
      </div>
    </>
  );
}
