import { NextResponse } from "next/server";
import { getAllLoops } from "@/lib/loops";
import { toPublishedLoop } from "@/lib/api-shape";

/**
 * GET /api/loops/published — every published loop, in the
 * reference-compatible shape (see lib/api-shape.ts): camelCase
 * fields plus the stored snake_case keys alongside, an
 * `installBundle` for every loop, a `featured` flag, and a per-loop
 * `version`. Counts (`copies`/`views`/`installs`), `createdAt`, and
 * author fields are omitted — no real values exist and none are
 * invented. Versioned alias: /api/v1/loops/published.
 */
export function GET() {
  return NextResponse.json(getAllLoops().map(toPublishedLoop));
}
