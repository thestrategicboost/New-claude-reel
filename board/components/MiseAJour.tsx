"use client";

import { useState, useTransition } from "react";
import { mettreAJourInstagram } from "@/app/(board)/actions";
import { dateHeure } from "@/lib/format";
import { IcoRefresh } from "./Icons";

// Affiche la date de dernière mise à jour + bouton « Mettre à jour ».
// Sur les modules branchés à Instagram, le bouton relit les vrais chiffres.
// Sur les modules encore en données d'exemple, il l'explique simplement.
export default function MiseAJour({ date, reel = false }: { date: string; reel?: boolean }) {
  const [enCours, demarrer] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  function lancer() {
    setMsg(null);
    demarrer(async () => {
      if (reel) {
        await mettreAJourInstagram();
        setMsg("C'est à jour.");
      } else {
        await new Promise((r) => setTimeout(r, 800));
        setMsg("Ce module utilise encore des données d'exemple. Il sera branché à une prochaine étape.");
      }
    });
  }

  return (
    <div>
      <div className="maj">
        <span className="point" aria-hidden />
        <span>Mis à jour le {dateHeure(date)}</span>
        <button className="btn btn-sombre btn-s" onClick={lancer} disabled={enCours}>
          <IcoRefresh className="" />
          {enCours ? "Mise à jour…" : "Mettre à jour"}
        </button>
      </div>
      {msg && !enCours && <div className="maj-msg">{msg}</div>}
    </div>
  );
}
