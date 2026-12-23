import { NextResponse } from "next/server";
import { backendFetch, extractErrorMessage } from "@/lib/backendApi";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { module_type, post_id, post_title, visitor_name, visitor_email, content, website } = body || {};

    if (!module_type || !post_id || !visitor_name?.trim() || !visitor_email?.trim() || !content?.trim()) {
      return NextResponse.json(
        { success: false, error: "Please fill in your name, email, and comment." },
        { status: 400 }
      );
    }

    const res = await backendFetch("/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module_type,
        post_id,
        post_title,
        visitor_name: String(visitor_name).trim(),
        visitor_email: String(visitor_email).trim(),
        content: String(content).trim(),
        website,
      }),
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok || json?.success === false) {
      return NextResponse.json(
        {
          success: false,
          error: extractErrorMessage(json, "Could not submit comment. Please try again."),
        },
        { status: res.status || 400 }
      );
    }

    return NextResponse.json(json?.data ?? json, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to submit comment." },
      { status: 500 }
    );
  }
}
