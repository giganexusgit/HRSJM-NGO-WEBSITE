import { NextRequest, NextResponse } from "next/server";
import { fetchPublishedSuccessStoryById } from "@/lib/backendApi";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Story ID is required" },
        { status: 400 }
      );
    }

    const story = await fetchPublishedSuccessStoryById(id);
    const rawPhoto = story?.photograph_url?.trim();

    if (rawPhoto && rawPhoto.startsWith("data:")) {
      const match = rawPhoto.match(
        /^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/
      );
      if (match) {
        const mimeType = match[1];
        const base64Data = match[2].replace(/\s+/g, "");
        const buffer = Buffer.from(base64Data, "base64");

        return new NextResponse(buffer, {
          status: 200,
          headers: {
            "Content-Type": mimeType,
            "Content-Length": String(buffer.length),
            "Cache-Control":
              "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
          },
        });
      }
    }

    if (
      rawPhoto &&
      (rawPhoto.startsWith("http://") || rawPhoto.startsWith("https://"))
    ) {
      return NextResponse.redirect(rawPhoto, { status: 307 });
    }

    const fallback =
      rawPhoto && rawPhoto.startsWith("/") ? rawPhoto : "/images/story-1.png";
    return NextResponse.redirect(new URL(fallback, request.url), {
      status: 307,
    });
  } catch (err) {
    console.warn("API /api/success-stories/[id]/image error:", err);
    return NextResponse.redirect(new URL("/images/story-1.png", request.url), {
      status: 307,
    });
  }
}
