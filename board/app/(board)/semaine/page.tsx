import PageHead, { BandeauExemple } from "@/components/PageHead";
import Semaine from "./Semaine";
import { DERNIERE_MAJ } from "@/lib/sample-data";

export const metadata = { title: "Ma semaine · Board TSB" };

export default function SemainePage() {
  return (
    <>
      <PageHead
        eyebrow="Créer"
        titre="Ma semaine"
        sous="Ton planning jour par jour. Objectif : 7 Reels. Quand un Reel sort sur Instagram, sa carte passe toute seule en « Publié »."
        maj={DERNIERE_MAJ.semaine}
      />
      <BandeauExemple />
      <Semaine />
    </>
  );
}
