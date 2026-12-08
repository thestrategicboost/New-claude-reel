"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export default function LoginForm({ depuis }: { depuis: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="login-form">
      <div>
        <div className="eyebrow">Espace privé</div>
        <h1 className="page-title" style={{ fontSize: 28 }}>Bon retour, Maé</h1>
      </div>
      <input type="hidden" name="depuis" value={depuis} />
      <label htmlFor="password">Mot de passe</label>
      <input id="password" name="password" type="password" className="input" autoComplete="current-password" required autoFocus />
      {state.error && <p className="erreur">{state.error}</p>}
      <button className="btn btn-or" type="submit" disabled={pending} style={{ padding: "13px 18px", fontSize: 14 }}>
        {pending ? "Connexion…" : "Entrer dans mon Board"}
      </button>
    </form>
  );
}
