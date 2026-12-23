import { NextRequest, NextResponse } from "next/server";
import { backendFetch, extractErrorMessage } from "@/lib/backendApi";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const params = new URLSearchParams();

    const search = searchParams.get("search")?.trim();
    const category = searchParams.get("category")?.trim();
    const sort = searchParams.get("sort")?.trim() || "newest";
    const page = searchParams.get("page")?.trim() || "1";
    const limit = searchParams.get("limit")?.trim() || "9";

    if (search) params.set("search", search);
    if (category && category !== "ALL" && category !== "All") {
      params.set("category", category);
    }
    params.set("sort", sort === "oldest" ? "oldest" : "newest");
    params.set("page", page);
    params.set("limit", limit);

    const res = await backendFetch(`/petitions/public?${params.toString()}`, {
      method: "GET",
      cache: "no-store",
    });

    const json = await res.json().catch(() => null);
    if (!res.ok || json?.success === false) {
      return NextResponse.json(
        {
          success: false,
          error: extractErrorMessage(json, "Failed to load petitions"),
        },
        { status: res.status || 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: json?.data || json,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        error: err?.message || "Unable to connect to petitions service",
      },
      { status: 500 }
    );
  }
}
