import { NextRequest, NextResponse } from "next/server";
import { fetchPetitionByIdOrSlug, getBackendApiUrl } from "@/lib/backendApi";

const LIVE_ORIGIN = "https://app.hrsjm.org";

function getOriginFromApiUrl(apiUrl: string): string {
  try {
    const u = new URL(apiUrl);
    return u.origin;
  } catch {
    return "http://localhost:3000";
  }
}

async function tryFetchImage(url: string): Promise<Response | null> {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    if (!contentType.startsWith("image/")) return null;
    return res;
  } catch {
    return null;
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ idOrSlug: string }> }
) {
  try {
    const { idOrSlug } = await params;
    if (!idOrSlug) {
      return NextResponse.redirect(
        new URL("/images/petitions/petitions-hero-1.jpg", request.url),
        { status: 307 }
      );
    }

    const petition = await fetchPetitionByIdOrSlug(idOrSlug);
    const rawImg = petition?.featured_image_url?.trim();

    if (rawImg && rawImg.startsWith("data:")) {
      const match = rawImg.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/);
      if (match) {
        const mimeType = match[1];
        const buffer = Buffer.from(match[2].replace(/\s+/g, ""), "base64");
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

    if (rawImg && (rawImg.startsWith("http://") || rawImg.startsWith("https://"))) {
      const res = await tryFetchImage(rawImg);
      if (res) {
        const buf = await res.arrayBuffer();
        return new NextResponse(buf, {
          status: 200,
          headers: {
            "Content-Type": res.headers.get("content-type") || "image/jpeg",
            "Content-Length": String(buf.byteLength),
            "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
          },
        });
      }
    }

    if (rawImg && rawImg.startsWith("/uploads/")) {
      const primaryOrigin = getOriginFromApiUrl(getBackendApiUrl());
      const candidates = [
        `${primaryOrigin}/api/v1${rawImg}`,
        `${primaryOrigin}${rawImg}`,
        `${LIVE_ORIGIN}/api/v1${rawImg}`,
      ];
      for (const candidate of candidates) {
        const res = await tryFetchImage(candidate);
        if (res) {
          const buf = await res.arrayBuffer();
          return new NextResponse(buf, {
            status: 200,
            headers: {
              "Content-Type": res.headers.get("content-type") || "image/jpeg",
              "Content-Length": String(buf.byteLength),
              "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
            },
          });
        }
      }
    }

    return NextResponse.redirect(
      new URL("/images/petitions/petitions-hero-1.jpg", request.url),
      { status: 307 }
    );
  } catch (err) {
    console.warn("API /api/petitions/[idOrSlug]/image error:", err);
    return NextResponse.redirect(
      new URL("/images/petitions/petitions-hero-1.jpg", request.url),
      { status: 307 }
    );
  }
}
