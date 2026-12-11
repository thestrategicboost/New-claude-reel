export function compact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} M`;
  if (n >= 10_000) return `${Math.round(n / 1000).toLocaleString("fr-FR")} k`;
  if (n >= 1_000) return `${(n / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} k`;
  return Math.round(n).toLocaleString("fr-FR");
}

export function entier(n: number): string {
  return n.toLocaleString("fr-FR").replace(/ /g, " ");
}

export function dateCourte(iso: string): string {
  return new Date(iso + (iso.length === 10 ? "T12:00:00" : "")).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    timeZone: "Europe/Paris",
  });
}

export function dateHeure(iso: string): string {
  const d = new Date(iso);
  // Toujours à l'heure de Paris, que la page soit calculée par le serveur ou par le navigateur.
  const jour = d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" });
  const heure = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
  return `${jour} à ${heure}`;
}

export function ratioTexte(r: number): string {
  return `${Math.round(r)}× sa normale`;
}
