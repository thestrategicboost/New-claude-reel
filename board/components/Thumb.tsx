import { compact } from "@/lib/format";

// Miniature de Reel. Étape 1 : un dégradé aux couleurs TSB.
// Étapes 2 et 3 : la vraie image de couverture du Reel.
export default function Thumb({
  hook,
  vues,
  teinte,
  badge,
  badgeOr,
}: {
  hook?: string;
  vues: number;
  teinte: number;
  badge?: string;
  badgeOr?: boolean;
}) {
  return (
    <div className={`thumb t${teinte % 6}`}>
      <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
        {badge ? <span className={badgeOr ? "ratio" : "pill pill-blanc"}>{badge}</span> : <span />}
      </div>
      {hook && <div className="thumb-hook">{hook}</div>}
      <div className="thumb-vues">
        {compact(vues)}
        <small>VUES</small>
      </div>
    </div>
  );
}
