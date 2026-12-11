import { NextRequest, NextResponse } from "next/server";
import { fetchBlogs, resolveNewsThumbnail } from "@/lib/backendApi";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "PUBLISHED";
    const category = searchParams.get("category") || undefined;
    const search = searchParams.get("search") || undefined;
    const page = parseInt(searchParams.get("page") || "1", 10) || 1;
    const limit = parseInt(searchParams.get("limit") || "50", 10) || 50;

    const data = await fetchBlogs({
      status,
      category,
      search,
      page,
      limit,
    });

    const sanitizedItems = (data.items || []).map((item) => ({
      ...item,
      thumbnail_url: resolveNewsThumbnail(item.thumbnail_url, item.category, item.id, "blog"),
    }));

    return NextResponse.json({
      success: true,
      items: sanitizedItems,
      totalCount: data.totalCount,
      page: data.page,
      limit: data.limit,
    });
  } catch (error: any) {
    console.error("API /api/blogs error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch blogs from database",
        items: [],
        totalCount: 0,
      },
      { status: 500 }
    );
  }
}
