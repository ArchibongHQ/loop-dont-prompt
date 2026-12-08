import { NextResponse } from "next/server";
import { getLoopBySlug } from "@/lib/loops";
import { buildLoopZip } from "@/lib/loop-download";

/**
 * GET /api/loops/<slug>/download — the per-loop download zip:
 * a generated README + kickoff under `.cursor/loops/<slug>/`,
 * plus the loop's install-bundle files at their install paths
 * when it ships any. Built on demand, so every loop — including
 * the prompt-only ones with no hook bundle — has a download.
 * Unknown slug: 404.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const loop = getLoopBySlug(slug);
  if (!loop) {
    return NextResponse.json({ error: "Loop not found" }, { status: 404 });
  }
  return new NextResponse(new Uint8Array(buildLoopZip(loop)), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${loop.slug}.zip"`,
    },
  });
}
