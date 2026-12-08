import PageHead from "@/components/PageHead";
import { LEAD_MAGNETS, MOTS_CLES } from "@/lib/sample-data";
import { entier } from "@/lib/format";

export const metadata = { title: "Mes mots-clés · Board TSB" };

export default function MotsCles() {
  const actifs = MOTS_CLES.filter((m) => m.actif).sort((a, b) => b.declenchements - a.declenchements);
  const inactifs = MOTS_CLES.filter((m) => !m.actif);
  return (
    <>
      <PageHead
        eyebrow="Réglages"
        titre="Mes mots-clés"
        sous="Tes mots-clés ManyChat et le lead magnet envoyé pour chacun. Le Studio s'en sert pour finir chaque script sur le bon appel à l'action."
      />
      <div className="bandeau-exemple">
        <span aria-hidden>✦</span>
        Relevés sur tes captures ManyChat du 8 décembre. Il reste à relier chaque mot-clé à son lead magnet.
      </div>

      <div className="grid g-2-1">
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Mot-clé</th>
                <th className="cache-mobile">Variantes</th>
                <th>Déclenchements</th>
                <th className="cache-mobile">Ouverture</th>
                <th>Lead magnet</th>
              </tr>
            </thead>
            <tbody>
              {[...actifs, ...inactifs].map((m) => (
                <tr key={m.motCle} style={{ opacity: m.actif ? 1 : 0.55 }}>
                  <td><span className="mot">{m.motCle}</span></td>
                  <td className="cache-mobile muted">{m.variantes.join(", ") || "·"}</td>
                  <td className="num">{entier(m.declenchements)}</td>
                  <td className="cache-mobile num">{m.tauxOuverture.toLocaleString("fr-FR")} %</td>
                  <td>{m.leadMagnet ?? <span className="a-completer">à relier</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <aside className="card" style={{ alignSelf: "start" }}>
          <div className="card-titre">Mes lead magnets</div>
          <div className="card-sous" style={{ marginBottom: 12 }}>Trouvés dans ton Google Drive</div>
          {LEAD_MAGNETS.map((l) => (
            <div className="tendance" key={l}>
              <span>{l}</span>
              <span className="pill pill-sable">PDF</span>
            </div>
          ))}
        </aside>
      </div>
    </>
  );
}
