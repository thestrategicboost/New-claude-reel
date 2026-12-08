"use client";

import { useState } from "react";
import { dateCourte, entier } from "@/lib/format";

type Point = { date: string; gagnes: number };

// Graphique en barres : abonnés gagnés par jour.
// Une seule série (pas de légende), barres fines arrondies en haut,
// grille discrète, le meilleur jour mis en valeur en or, info-bulle au survol.
export default function BarChart({ data, height = 220 }: { data: Point[]; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 720;
  const H = height;
  const pad = { top: 22, right: 8, bottom: 26, left: 36 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;
  const max = Math.max(...data.map((d) => d.gagnes));
  const niceMax = Math.ceil(max / 100) * 100 || 10;
  const step = innerW / data.length;
  const barW = Math.max(3, step - 2); // 2px d'espace entre les barres
  const best = data.findIndex((d) => d.gagnes === max);
  const ticks = [0, niceMax / 2, niceMax];
  const y = (v: number) => pad.top + innerH - (v / niceMax) * innerH;

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Abonnés gagnés par jour sur 30 jours">
        <defs>
          <linearGradient id="or-barre" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e4c27e" />
            <stop offset="100%" stopColor="#b48a3a" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} stroke="#ece4da" strokeWidth={1} />
            <text x={pad.left - 8} y={y(t) + 3.5} textAnchor="end" fontSize="10" fill="#9a8877" fontFamily="Poppins">
              {entier(t)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = pad.left + i * step + (step - barW) / 2;
          const top = y(d.gagnes);
          const h = pad.top + innerH - top;
          const r = Math.min(4, barW / 2, h);
          const path = `M${x},${pad.top + innerH} V${top + r} Q${x},${top} ${x + r},${top} H${x + barW - r} Q${x + barW},${top} ${x + barW},${top + r} V${pad.top + innerH} Z`;
          const isBest = i === best;
          const faded = hover !== null && hover !== i;
          return (
            <g key={d.date}>
              <path d={path} fill={isBest ? "url(#or-barre)" : "#c09267"} opacity={faded ? 0.45 : isBest ? 1 : 0.82} />
              {/* zone de survol plus large que la barre */}
              <rect
                x={pad.left + i * step}
                y={pad.top}
                width={step}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              />
            </g>
          );
        })}
        {/* étiquette directe : le meilleur jour uniquement */}
        <text
          x={pad.left + best * step + step / 2}
          y={y(max) - 7}
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="#352516"
          fontFamily="Poppins"
        >
          +{entier(max)}
        </text>
        {data.map((d, i) =>
          i % 5 === 0 ? (
            <text key={d.date} x={pad.left + i * step + step / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#9a8877" fontFamily="Poppins">
              {dateCourte(d.date)}
            </text>
          ) : null,
        )}
      </svg>
      {hover !== null && (
        <div
          className="chart-tip"
          style={{
            left: `${((pad.left + hover * step + step / 2) / W) * 100}%`,
            top: `${(y(data[hover].gagnes) / H) * 100}%`,
            marginTop: -8,
          }}
        >
          {dateCourte(data[hover].date)} · <b>+{entier(data[hover].gagnes)}</b> abonnés
        </div>
      )}
    </div>
  );
}
