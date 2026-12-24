import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backendApi";

const LIVE_ORIGIN = "https://app.hrsjm.org";

function getOriginFromApiUrl(apiUrl: string): string {
  try {
    const u = new URL(apiUrl);
    return u.origin;
  } catch {
    return "http://localhost:3000";
  }
}

async function tryFetchMedia(url: string): Promise<Response | null> {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    if (contentType.includes("text/html")) return null;
    return res;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const mediaPath = request.nextUrl.searchParams.get("path") || "";

  if (!mediaPath.startsWith("/uploads/petitions/")) {
    return new NextResponse("Invalid media path", { status: 400 });
  }

  const primaryOrigin = getOriginFromApiUrl(getBackendApiUrl());
  const candidates = [
    `${primaryOrigin}/api/v1${mediaPath}`,
    `${primaryOrigin}${mediaPath}`,
    `${LIVE_ORIGIN}/api/v1${mediaPath}`,
  ];

  let res: Response | null = null;
  for (const candidate of candidates) {
    res = await tryFetchMedia(candidate);
    if (res) break;
  }

  if (!res) {
    return new NextResponse("Media not found", { status: 404 });
  }

  const buffer = await res.arrayBuffer();
  const contentType = res.headers.get("content-type") || "image/jpeg";

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
