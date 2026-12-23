import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backendApi";

const PROD_ORIGIN = "http://194.164.151.17:3000";

function getOriginFromApiUrl(apiUrl: string): string {
  try {
    const u = new URL(apiUrl);
    return u.origin;
  } catch {
    return "http://localhost:3000";
  }
}

export async function GET(request: NextRequest) {
  const mediaPath = request.nextUrl.searchParams.get("path") || "";

  if (!mediaPath.startsWith("/uploads/petitions/")) {
    return new NextResponse("Invalid media path", { status: 400 });
  }

  const primaryOrigin = getOriginFromApiUrl(getBackendApiUrl());
  let res: Response | null = null;

  try {
    res = await fetch(`${primaryOrigin}${mediaPath}`, { cache: "no-store" });
  } catch {
    if (primaryOrigin.includes("localhost") || primaryOrigin.includes("127.0.0.1")) {
      try {
        res = await fetch(`${PROD_ORIGIN}${mediaPath}`, { cache: "no-store" });
      } catch {
        res = null;
      }
    }
  }

  if (!res || !res.ok) {
    return new NextResponse("Media not found", { status: 404 });
  }

  const buffer = await res.arrayBuffer();
  const contentType = res.headers.get("content-type") || "image/jpeg";

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
