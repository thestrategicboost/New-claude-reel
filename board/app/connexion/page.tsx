import LoginForm from "./LoginForm";

export const metadata = { title: "Connexion · Board TSB" };

export default async function Connexion({ searchParams }: { searchParams: Promise<{ depuis?: string }> }) {
  const { depuis } = await searchParams;
  return (
    <main className="login-page">
      <section className="login-visuel">
        <span className="cercle" style={{ width: 420, height: 420, right: -140, top: -120 }} />
        <span className="cercle" style={{ width: 260, height: 260, right: -40, top: -20 }} />
        <div>
          <div className="brand-name" style={{ fontSize: 30 }}>Board TSB</div>
          <div className="brand-sub">The Strategic Boost</div>
        </div>
        <p className="login-citation">
          Ta liberté commence quand tu apprends à <em>te choisir.</em>
        </p>
      </section>
      <section className="login-form-wrap">
        <LoginForm depuis={depuis ?? "/"} />
      </section>
    </main>
  );
}
