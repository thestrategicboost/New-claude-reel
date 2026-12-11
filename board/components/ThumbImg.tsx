"use client";

import { useState } from "react";

// Image de couverture : si elle ne charge pas, on la cache et le dégradé TSB reste visible.
export default function ThumbImg({ src }: { src: string }) {
  const [ko, setKo] = useState(false);
  if (ko) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="thumb-img" src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setKo(true)} />;
}
