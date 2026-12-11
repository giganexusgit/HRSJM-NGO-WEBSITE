import { NextRequest, NextResponse } from "next/server";
import { fetchNewsByIdOrSlug, resolveNewsThumbnail } from "@/lib/backendApi";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "News ID is required" },
        { status: 400 }
      );
    }

    const newsItem = await fetchNewsByIdOrSlug(id);
    const rawThumb = newsItem?.thumbnail_url?.trim();

    if (rawThumb && rawThumb.startsWith("data:")) {
      const match = rawThumb.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/);
      if (match) {
        const mimeType = match[1];
        const base64Data = match[2].replace(/\s+/g, "");
        const buffer = Buffer.from(base64Data, "base64");

        return new NextResponse(buffer, {
          status: 200,
          headers: {
            "Content-Type": mimeType,
            "Content-Length": String(buffer.length),
            "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
          },
        });
      }
    }

    if (rawThumb && (rawThumb.startsWith("http://") || rawThumb.startsWith("https://"))) {
      return NextResponse.redirect(rawThumb, { status: 307 });
    }

    const fallbackPath = resolveNewsThumbnail(rawThumb, newsItem?.category);
    return NextResponse.redirect(new URL(fallbackPath, request.url), { status: 307 });
  } catch (err) {
    console.warn("API /api/news/[id]/image error:", err);
    return NextResponse.redirect(
      new URL("/images/news-featured-supreme-court.png", request.url),
      { status: 307 }
    );
  }
}
