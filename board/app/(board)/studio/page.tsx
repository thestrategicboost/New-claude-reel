import PageHead from "@/components/PageHead";
import Studio from "./Studio";
import { lireWinner } from "@/lib/veille";

export const metadata = { title: "Studio de création · Board TSB" };

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ refaire?: string }> }) {
  const { refaire } = await searchParams;
  const modele = refaire ? await lireWinner(refaire) : null;
  return (
    <>
      <PageHead
        eyebrow="Créer"
        titre="Studio de création"
        accent="de l'idée au Reel"
        sous="Une idée, la tienne ou un Reel viral, et je te sors 10 hooks puis un script prêt à tourner, avec ta façon de parler."
      />
      <div className="bandeau-exemple">
        <span aria-hidden>✦</span>
        Exemple de démonstration : la vraie rédaction avec Claude arrive à l'étape 4.
      </div>
      <Studio
        refaire={refaire}
        modele={modele ? { compte: modele.compte, hook: modele.hookFr ?? modele.hook, format: modele.format, pourquoi: modele.pourquoi } : undefined}
      />
    </>
  );
}
