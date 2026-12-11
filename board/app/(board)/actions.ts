"use server";

import { updateTag } from "next/cache";
import { TAG_INSTAGRAM } from "@/lib/stats";

// Bouton « Mettre à jour » : on oublie les chiffres gardés en mémoire
// et la page relit tout de suite tes statistiques chez Instagram.
export async function mettreAJourInstagram() {
  updateTag(TAG_INSTAGRAM);
}

// Bouton « Lancer la veille » de la page Reels winners.
export async function lancerVeilleBouton(): Promise<{ ok: boolean; message: string }> {
  const { lancerVeille } = await import("@/lib/veille");
  try {
    return await lancerVeille("bouton");
  } catch (e) {
    return { ok: false, message: `La veille n'a pas pu être lancée. Raison : ${(e as Error).message}` };
  }
}
