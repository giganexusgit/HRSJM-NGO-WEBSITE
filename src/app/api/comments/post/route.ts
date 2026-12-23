import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/backendApi";

export async function GET(request: NextRequest) {
  const moduleType = request.nextUrl.searchParams.get("module") || "";
  const postId = request.nextUrl.searchParams.get("post_id") || "";

  if (!moduleType || !postId) {
    return NextResponse.json(
      { comments_enabled: false, comments: [] },
      { status: 200 }
    );
  }

  try {
    const res = await backendFetch(
      `/comments/post?module=${encodeURIComponent(moduleType)}&post_id=${encodeURIComponent(postId)}`,
      { cache: "no-store" }
    );
    if (!res.ok) {
      return NextResponse.json({ comments_enabled: false, comments: [] }, { status: 200 });
    }
    const json = await res.json();
    const data = json?.data ?? json;
    return NextResponse.json({
      comments_enabled: Boolean(data?.comments_enabled),
      comments: Array.isArray(data?.comments) ? data.comments : [],
    });
  } catch {
    return NextResponse.json({ comments_enabled: false, comments: [] }, { status: 200 });
  }
}
