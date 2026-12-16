import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/backendApi";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const identifier = String(body?.identifier || "").trim();
    const password = String(body?.password || "");

    if (!identifier || !password) {
      return NextResponse.json(
        {
          success: false,
          error: "Email or mobile number and password are required.",
        },
        { status: 400 }
      );
    }

    const res = await backendFetch("/auth/delete-account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return NextResponse.json(
        {
          success: false,
          error:
            data?.message ||
            data?.error ||
            "Unable to verify credentials or delete account.",
        },
        { status: res.status }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        data?.message ||
        "Your HRSJM account and personal data have been deleted.",
    });
  } catch (error: any) {
    console.error("API /api/delete-account error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error?.message || "Failed to process account deletion request.",
      },
      { status: 500 }
    );
  }
}
