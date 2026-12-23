import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/backendApi";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ docId: string }> }
) {
  try {
    const { docId } = await context.params;
    const isDownload = request.nextUrl.searchParams.get("download") === "1";
    const inlineParam = isDownload ? "0" : "1";

    const res = await backendFetch(
      `/petitions/documents/${encodeURIComponent(docId)}/download?inline=${inlineParam}`,
      {
        method: "GET",
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return new NextResponse("Document not found or unauthorized", {
        status: res.status || 404,
      });
    }

    const arrayBuffer = await res.arrayBuffer();
    const contentType = res.headers.get("content-type") || "application/pdf";
    const contentDisposition =
      res.headers.get("content-disposition") ||
      (isDownload ? "attachment; filename=\"petition-document.pdf\"" : "inline");

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": contentDisposition,
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch {
    return new NextResponse("Unable to load document", { status: 500 });
  }
}
