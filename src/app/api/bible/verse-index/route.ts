import { listBibleVerseNumbers } from "@/lib/bible-text";

export const dynamic = "force-static";

export async function GET() {
  return Response.json(await listBibleVerseNumbers(), {
    headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "X-Robots-Tag": "noindex",
    },
  });
}
