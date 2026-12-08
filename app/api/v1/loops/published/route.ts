import { NextResponse } from "next/server";
import { getAllLoops } from "@/lib/loops";
import { toPublishedLoop } from "@/lib/api-shape";

/**
 * GET /api/v1/loops/published — versioned alias of
 * /api/loops/published. The v1 prefix exists so a future schema
 * change can ship under /api/v2 without silently breaking
 * consumers of this shape.
 */
export function GET() {
  return NextResponse.json(getAllLoops().map(toPublishedLoop));
}
