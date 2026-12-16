import { NextRequest, NextResponse } from "next/server";
import { fetchEventById, resolveEventCoverImage } from "@/lib/backendApi";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Event ID is required" },
        { status: 400 }
      );
    }

    const event = await fetchEventById(id, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const rawCover = event?.cover_image_url?.trim();

    if (rawCover && rawCover.startsWith("data:")) {
      const match = rawCover.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/);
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

    if (rawCover && (rawCover.startsWith("http://") || rawCover.startsWith("https://"))) {
      return NextResponse.redirect(rawCover, { status: 307 });
    }

    const fallbackPath = resolveEventCoverImage(rawCover, event?.category);
    return NextResponse.redirect(new URL(fallbackPath, request.url), { status: 307 });
  } catch (err) {
    console.warn("API /api/events/[id]/image error:", err);
    return NextResponse.redirect(
      new URL("/images/events-child-rights-workshop.jpg", request.url),
      { status: 307 }
    );
  }
}
