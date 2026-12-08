"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/connexion/actions";
import { IcoAccueil, IcoStats, IcoEtoile, IcoPlume, IcoCalendrier, IcoCle } from "./Icons";

const GROUPES = [
  {
    label: "Créer",
    liens: [
      { href: "/studio", label: "Studio de création", Icon: IcoPlume },
      { href: "/semaine", label: "Ma semaine", Icon: IcoCalendrier },
    ],
  },
  {
    label: "Mon Instagram",
    liens: [
      { href: "/", label: "Vue d'ensemble", Icon: IcoAccueil },
      { href: "/statistiques", label: "Mes statistiques", Icon: IcoStats },
      { href: "/reels-winners", label: "Reels winners", Icon: IcoEtoile },
    ],
  },
  {
    label: "Réglages",
    liens: [{ href: "/mots-cles", label: "Mes mots-clés", Icon: IcoCle }],
  },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-name">Board TSB</div>
        <div className="brand-sub">The Strategic Boost</div>
      </div>
      {GROUPES.map((g) => (
        <nav className="nav-group" key={g.label} aria-label={g.label}>
          <div className="nav-label">{g.label}</div>
          {g.liens.map(({ href, label, Icon }) => {
            const active = href === "/" ? path === "/" : path.startsWith(href);
            return (
              <Link key={href} href={href} className={`nav-link${active ? " active" : ""}`}>
                <Icon />
                {label}
              </Link>
            );
          })}
        </nav>
      ))}
      <div className="sidebar-foot">
        @thestrategicboost.fr
        <form action={logout}>
          <button type="submit">Se déconnecter</button>
        </form>
      </div>
    </aside>
  );
}
