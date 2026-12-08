import PageHead, { BandeauExemple } from "@/components/PageHead";
import Winners from "./Winners";
import { DERNIERE_MAJ } from "@/lib/sample-data";

export const metadata = { title: "Reels winners · Board TSB" };

export default function ReelsWinners() {
  return (
    <>
      <PageHead
        eyebrow="Veille"
        titre="Reels winners"
        sous="Les Reels de tes concurrentes qui explosent leur propre normale. Un Reel à « 45× sa normale » a fait 45 fois plus de vues que d'habitude pour ce compte."
        maj={DERNIERE_MAJ.winners}
      />
      <BandeauExemple />
      <Winners />
    </>
  );
}
