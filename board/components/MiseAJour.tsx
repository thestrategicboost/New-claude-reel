"use client";

import { useState } from "react";
import { dateHeure } from "@/lib/format";
import { IcoRefresh } from "./Icons";

// Affiche la date de dernière mise à jour + bouton « Mettre à jour ».
// Étape 1 : le bouton est une simulation. Il lancera la vraie collecte à l'étape 2.
export default function MiseAJour({ date }: { date: string }) {
  const [etat, setEtat] = useState<"repos" | "encours" | "info">("repos");

  function lancer() {
    setEtat("encours");
    setTimeout(() => setEtat("info"), 1200);
  }

  return (
    <div>
      <div className="maj">
        <span className="point" aria-hidden />
        <span>Mis à jour le {dateHeure(date)}</span>
        <button className="btn btn-sombre btn-s" onClick={lancer} disabled={etat === "encours"}>
          <IcoRefresh className="" />
          {etat === "encours" ? "Mise à jour…" : "Mettre à jour"}
        </button>
      </div>
      {etat === "info" && (
        <div className="maj-msg">Données d'exemple : la vraie mise à jour arrive à l'étape 2.</div>
      )}
    </div>
  );
}
