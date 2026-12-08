"use client";

import { useState } from "react";

export default function CopyButton({ texte, label = "Copier" }: { texte: string; label?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-doux btn-s"
      onClick={async () => {
        await navigator.clipboard.writeText(texte);
        setOk(true);
        setTimeout(() => setOk(false), 1500);
      }}
    >
      {ok ? "Copié" : label}
    </button>
  );
}
