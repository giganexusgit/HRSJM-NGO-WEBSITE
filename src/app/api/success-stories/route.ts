import { NextResponse } from "next/server";
import { fetchPublishedSuccessStories } from "@/lib/backendApi";

export async function GET() {
  const items = await fetchPublishedSuccessStories();
  return NextResponse.json({
    success: true,
    items,
    totalCount: items.length,
  });
}
