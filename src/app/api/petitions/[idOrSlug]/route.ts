import { NextRequest, NextResponse } from "next/server";
import { backendFetch, extractErrorMessage } from "@/lib/backendApi";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ idOrSlug: string }> }
) {
  try {
    const { idOrSlug } = await context.params;
    const res = await backendFetch(`/petitions/public/${encodeURIComponent(idOrSlug)}`, {
      method: "GET",
      cache: "no-store",
    });

    const json = await res.json().catch(() => null);
    if (!res.ok || json?.success === false) {
      return NextResponse.json(
        {
          success: false,
          error: extractErrorMessage(json, "Petition not found"),
        },
        { status: res.status || 404 }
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
        error: err?.message || "Unable to fetch petition details",
      },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ idOrSlug: string }> }
) {
  try {
    const { idOrSlug } = await context.params;
    const body = await request.json().catch(() => ({}));
    const action = body?.action === "view" ? "view" : "share";

    const res = await backendFetch(
      `/petitions/public/${encodeURIComponent(idOrSlug)}/${action}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      }
    );

    const json = await res.json().catch(() => null);
    if (!res.ok || json?.success === false) {
      return NextResponse.json(
        {
          success: false,
          error: extractErrorMessage(json, "Failed to track petition interaction"),
        },
        { status: res.status || 400 }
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
        error: err?.message || "Failed to track petition interaction",
      },
      { status: 500 }
    );
  }
}
