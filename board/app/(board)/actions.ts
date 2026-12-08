"use server";

import { updateTag } from "next/cache";
import { TAG_INSTAGRAM } from "@/lib/stats";

// Bouton « Mettre à jour » : on oublie les chiffres gardés en mémoire
// et la page relit tout de suite tes statistiques chez Instagram.
export async function mettreAJourInstagram() {
  updateTag(TAG_INSTAGRAM);
}
