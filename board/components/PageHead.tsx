import MiseAJour from "./MiseAJour";

export default function PageHead({
  eyebrow,
  titre,
  accent,
  sous,
  maj,
  majReel,
  majVeille,
  majLibelle,
}: {
  eyebrow: string;
  titre: string;
  accent?: string;
  sous?: string;
  maj?: string;
  majReel?: boolean;
  majVeille?: boolean;
  majLibelle?: string;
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
      {(maj || majVeille) && <MiseAJour date={maj} reel={majReel} veille={majVeille} libelle={majLibelle} />}
    </header>
  );
}

export function BandeauExemple({ texte }: { texte?: string }) {
  return (
    <div className="bandeau-exemple">
      <span aria-hidden>✦</span>
      {texte ?? "Données d'exemple pour valider le design. Tes vrais chiffres arrivent à l'étape suivante."}
    </div>
  );
}

// Affiché quand Instagram ne répond pas : on montre les données d'exemple et la raison.
export function BandeauStats({ source, erreur }: { source: "instagram" | "exemple"; erreur?: string }) {
  if (source === "instagram") return null;
  return (
    <BandeauExemple
      texte={
        erreur
          ? `Tes vrais chiffres n'ont pas pu être lus, voici des données d'exemple. Raison : ${erreur}`
          : "Données d'exemple : le code d'accès Instagram n'est pas encore branché."
      }
    />
  );
}
