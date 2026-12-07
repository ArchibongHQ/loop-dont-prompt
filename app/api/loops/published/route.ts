import { NextResponse } from "next/server";
import { getAllLoops } from "@/lib/loops";

/** GET /api/loops/published — every published loop, same shape as the
 * seed dataset (data/loops.json). The dataset holds no internal-only
 * fields, so the response is the stored record as-is. */
export function GET() {
  return NextResponse.json(getAllLoops());
}
