import MiseAJour from "./MiseAJour";

export default function PageHead({
  eyebrow,
  titre,
  accent,
  sous,
  maj,
}: {
  eyebrow: string;
  titre: string;
  accent?: string;
  sous?: string;
  maj?: string;
}) {
  return (
    <header className="page-head">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1 className="page-title">
          {titre}
          {accent && <span className="accent-script">{accent}</span>}
        </h1>
        {sous && <p className="page-sub">{sous}</p>}
      </div>
      {maj && <MiseAJour date={maj} />}
    </header>
  );
}

export function BandeauExemple() {
  return (
    <div className="bandeau-exemple">
      <span aria-hidden>✦</span>
      Données d'exemple pour valider le design. Tes vrais chiffres arrivent à l'étape suivante.
    </div>
  );
}
