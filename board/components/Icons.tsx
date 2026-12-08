// Icônes fines, dessinées à la main en SVG (pas de dépendance).
type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const IcoAccueil = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>);
export const IcoStats = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>);
export const IcoEtoile = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7L12 3z"/></svg>);
export const IcoPlume = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M20 4c-6 0-11 4-12.5 11.5L6 20M7.5 15.5C12 15 16 12 20 4"/><path d="M9 12h5"/></svg>);
export const IcoCalendrier = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>);
export const IcoCle = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/></svg>);
export const IcoRefresh = (p: P) => (<svg viewBox="0 0 24 24" {...base} {...p}><path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/></svg>);
