import { NextRequest, NextResponse } from "next/server";
import { processDueRules } from "@/lib/recurring";

export const dynamic = "force-dynamic";

/**
 * Processes all due automatic-giving rules.
 * Triggered by Vercel Cron (see vercel.json). If CRON_SECRET is set, the
 * request must carry `Authorization: Bearer <CRON_SECRET>`.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const result = await processDueRules();
  return NextResponse.json({ ok: true, ...result });
}
