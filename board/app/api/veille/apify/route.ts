import { after, NextResponse } from "next/server";
import { traiterVeille } from "@/lib/veille";
import { autorise } from "../autorisation";

// Apify prévient ici quand une veille est terminée.
// On répond tout de suite, puis on traite les Reels en arrière-plan.
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(req: Request) {
  if (!autorise(req)) return NextResponse.json({ ok: false }, { status: 401 });
  let runId: string | undefined;
  try {
    const corps = await req.json();
    runId = corps?.resource?.id ?? corps?.eventData?.actorRunId;
  } catch {}
  if (!runId || !/^[A-Za-z0-9]{6,40}$/.test(runId)) return NextResponse.json({ ok: false }, { status: 400 });
  const id = runId;
  after(async () => {
    try {
      await traiterVeille(id);
    } catch (e) {
      console.error("Veille :", (e as Error).message);
    }
  });
  return NextResponse.json({ ok: true });
}
