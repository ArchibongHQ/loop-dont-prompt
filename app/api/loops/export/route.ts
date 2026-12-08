import { NextResponse } from "next/server";
import { getAllLoops } from "@/lib/loops";
import { loopsAsCsv, loopsAsMarkdown } from "@/lib/api-shape";

/**
 * GET /api/loops/export?format=md|csv — the whole dataset as one
 * Markdown table or one CSV file, so the loops survive the site
 * (B2.3 multi-format export). The same data the pages and the
 * published API serve, from the same source of truth.
 */
export function GET(request: Request) {
  const format = new URL(request.url).searchParams.get("format");
  const loops = getAllLoops();
  if (format === "md") {
    return new NextResponse(loopsAsMarkdown(loops), {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": 'attachment; filename="loops.md"',
      },
    });
  }
  if (format === "csv") {
    return new NextResponse(loopsAsCsv(loops), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="loops.csv"',
      },
    });
  }
  return NextResponse.json(
    { error: "Pass ?format=md or ?format=csv" },
    { status: 400 },
  );
}
