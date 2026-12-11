import { compact } from "@/lib/format";
import ThumbImg from "./ThumbImg";

// Miniature de Reel. Étape 1 : un dégradé aux couleurs TSB.
// Avec src : la vraie image de couverture du Reel (le dégradé reste visible si elle ne charge pas).
export default function Thumb({
  hook,
  vues,
  teinte,
  badge,
  badgeOr,
  src,
  lien,
}: {
  hook?: string;
  vues: number;
  teinte: number;
  badge?: string;
  badgeOr?: boolean;
  src?: string;
  lien?: string;
}) {
  const contenu = (
    <>
      {src && <ThumbImg src={src} />}
      <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
        {badge ? <span className={badgeOr ? "ratio" : "pill pill-blanc"}>{badge}</span> : <span />}
      </div>
      {hook && <div className="thumb-hook">{hook}</div>}
      <div className="thumb-vues">
        {compact(vues)}
        <small>VUES</small>
      </div>
    </>
  );
  if (lien)
    return (
      <a className={`thumb t${teinte % 6}`} href={lien} target="_blank" rel="noreferrer" title="Voir sur Instagram">
        {contenu}
      </a>
    );
  return <div className={`thumb t${teinte % 6}`}>{contenu}</div>;
}
