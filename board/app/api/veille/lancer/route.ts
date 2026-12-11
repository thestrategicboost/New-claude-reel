import { NextResponse } from "next/server";
import { lancerVeille } from "@/lib/veille";
import { autorise } from "../autorisation";

// Réveil automatique (Vercel Cron, tous les 2 jours) : lance une veille.
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(req: Request) {
  if (!autorise(req)) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    return NextResponse.json(await lancerVeille("automatique"));
  } catch (e) {
    return NextResponse.json({ ok: false, message: (e as Error).message }, { status: 500 });
  }
}
