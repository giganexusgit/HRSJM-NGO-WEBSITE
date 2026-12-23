import { NextRequest, NextResponse } from "next/server";
import { fetchWhistleblowerLetterByIdOrSlug } from "@/lib/backendApi";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const download = request.nextUrl.searchParams.get("download") === "1";
    const letter = await fetchWhistleblowerLetterByIdOrSlug(id);
    const rawPdf = letter?.pdf_url?.trim();

    if (!rawPdf) {
      return NextResponse.json(
        { success: false, error: "PDF attachment not found" },
        { status: 404 }
      );
    }

    const filename = (letter?.pdf_filename || `${letter?.slug || id}.pdf`).replace(
      /[^a-zA-Z0-9._-]/g,
      "_"
    );

    if (rawPdf.startsWith("data:")) {
      const match = rawPdf.match(
        /^data:(application\/pdf|image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/
      );
      if (match) {
        const mimeType = match[1];
        const base64Data = match[2].replace(/\s+/g, "");
        const buffer = Buffer.from(base64Data, "base64");
        return new NextResponse(buffer, {
          status: 200,
          headers: {
            "Content-Type": mimeType,
            "Content-Length": String(buffer.length),
            "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
            "Cache-Control": "public, max-age=3600",
          },
        });
      }
    }

    if (rawPdf.startsWith("http://") || rawPdf.startsWith("https://")) {
      return NextResponse.redirect(rawPdf, { status: 307 });
    }

    return NextResponse.redirect(new URL(rawPdf, request.url), { status: 307 });
  } catch (err) {
    console.warn("API /api/whistleblower-letters/[id]/pdf error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load PDF" },
      { status: 500 }
    );
  }
}
