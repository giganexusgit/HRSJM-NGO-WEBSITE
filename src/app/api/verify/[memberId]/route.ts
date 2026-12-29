import { NextResponse } from "next/server";
import { verifyMemberPublic } from "@/lib/backendApi";

export async function GET(
  _request: Request,
  context: { params: Promise<{ memberId: string }> }
) {
  try {
    const { memberId } = await context.params;
    const result = await verifyMemberPublic(memberId);
    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
      },
    });
  } catch (error: unknown) {
    console.error("Public member verification API error:", error);
    return NextResponse.json(
      {
        found: false,
        verified: false,
        status: "ERROR",
        message: "Internal error while verifying member credentials.",
      },
      { status: 500 }
    );
  }
}
