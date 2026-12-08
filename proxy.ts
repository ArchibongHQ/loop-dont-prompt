import { NextResponse, type NextRequest } from "next/server";
import loops from "@/data/loops.json";

/**
 * Proxy for loop detail pages: the unknown-slug check runs before
 * streaming starts, so an unknown slug returns a real 404 on the
 * first request, not just on cached repeats.
 *
 * Why this exists: with Cache Components, a `notFound()` call inside
 * the detail page runs after the prerendered shell has started
 * streaming with a 200 status — the body is the 404 page but the
 * status is 200 until the response is cached, and only cached
 * repeats come back 404 (Next.js docs, "Status codes": "With Cache
 * Components, an interrupt can preserve its status when it runs
 * during prerendering... A request-time check inside the page runs
 * after the shell is sent... so the status remains 200"). The docs'
 * answer is to run the check before streaming starts, in Proxy.
 * The page's own `notFound()` calls stay as well, for client-side
 * navigations that render the full not-found UI.
 *
 * The check is a membership test against the slug list imported
 * from the dataset — one source of truth, no duplicated list, no
 * fetch. Only `/loops/<one segment>` is matched; `/loops` itself,
 * the API routes, and everything else pass through untouched.
 */

const KNOWN_SLUGS = new Set<string>(
  (loops as { slug: string }[]).map((loop) => loop.slug),
);

const NOT_FOUND_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Loop not found — Loop, Don’t Prompt</title>
<style>body{margin:0;background:#0b0a08;color:#f6f3ec;font-family:system-ui,sans-serif}main{max-width:56rem;margin:0 auto;padding:4rem 1.25rem}p.k{font-size:.75rem;letter-spacing:.15em;text-transform:uppercase;color:#ffb800}h1{font-size:2.25rem;line-height:1.2;margin:1rem 0}p{font-size:1.125rem;line-height:1.6;color:#c4bca9;max-width:36rem}a{display:inline-block;margin-top:2rem;background:#ffb800;color:#0b0a08;font-weight:600;text-decoration:none;border-radius:9999px;padding:.75rem 1.5rem}</style>
</head>
<body>
<main>
<p class="k">404 — Not found</p>
<h1>No loop with that name</h1>
<p>There is no loop at this address. It may have been renamed, or the link may have a typo. Browse the full directory to find the loop you were looking for.</p>
<p><a href="/loops">Browse all loops</a></p>
</main>
</body>
</html>
`;

export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  if (slug && !KNOWN_SLUGS.has(slug)) {
    return new NextResponse(NOT_FOUND_HTML, {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/loops/:slug",
};
