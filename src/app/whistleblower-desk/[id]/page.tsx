import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Calendar, Download, FileText } from "lucide-react";
import { createOpenGraph, createTwitter } from "@/lib/seo";
import { fetchWhistleblowerLetterByIdOrSlug } from "@/lib/backendApi";
import SharePostBar from "@/components/common/SharePostBar";
import styles from "@/components/whistleblower/whistleblowerDesk.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const letter = await fetchWhistleblowerLetterByIdOrSlug(id);
  if (!letter) {
    return { title: "Letter Not Found | HRSJM Whistleblower Desk" };
  }
  const canonicalPath = `/whistleblower-desk/${encodeURIComponent(letter.slug || letter.id)}`;
  const desc = (letter.short_description || letter.title).slice(0, 155);
  return {
    title: `${letter.title} | HRSJM Whistleblower Desk`,
    description: desc,
    alternates: { canonical: canonicalPath },
    openGraph: createOpenGraph({
      title: letter.title,
      description: desc,
      urlPath: canonicalPath,
      image: "/images/petitions/petitions-hero-1.jpg",
      imageAlt: letter.title,
      type: "article",
    }),
    twitter: createTwitter({
      title: letter.title,
      description: desc,
      image: "/images/petitions/petitions-hero-1.jpg",
      card: "summary_large_image",
    }),
  };
}

export default async function WhistleblowerLetterDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const letter = await fetchWhistleblowerLetterByIdOrSlug(id);

  if (!letter) {
    notFound();
  }

  const dateLabel = letter.published_at || letter.created_at;
  const paragraphs = (letter.content || "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const pdfViewUrl = letter.pdf_url
    ? `/api/whistleblower-letters/${encodeURIComponent(letter.id)}/pdf`
    : null;
  const pdfDownloadUrl = letter.pdf_url
    ? `/api/whistleblower-letters/${encodeURIComponent(letter.id)}/pdf?download=1`
    : null;

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/" className={styles.breadcrumbLink}>
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/whistleblower-desk" className={styles.breadcrumbLink}>
              Whistleblower Desk
            </Link>
            <span aria-hidden="true">/</span>
            <span className={styles.breadcrumbCurrent}>{letter.title}</span>
          </nav>

          <h1 className={styles.heading} style={{ marginTop: "18px" }}>
            {letter.title}
          </h1>
        </div>
      </section>

      <section className={styles.mainSection}>
        <div className={styles.container}>
          <article className={styles.detailCard}>
            <Link href="/whistleblower-desk" className={styles.backLink}>
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Back to Whistleblower Desk</span>
            </Link>

            <div className={styles.cardMeta}>
              {letter.reference_number && (
                <span className={styles.refBadge}>{letter.reference_number}</span>
              )}
              {dateLabel && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                  <Calendar size={14} aria-hidden="true" />
                  {new Date(dateLabel).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              )}
            </div>

            <h2 className={styles.detailTitle}>{letter.title}</h2>
            <p className={styles.detailSummary}>{letter.short_description}</p>

            {paragraphs.map((p, idx) => (
              <p key={idx} className={styles.detailParagraph}>
                {p}
              </p>
            ))}

            {pdfViewUrl && pdfDownloadUrl && (
              <div className={styles.pdfSection}>
                <div className={styles.pdfHeader}>
                  <h3 className={styles.pdfHeading}>
                    <FileText size={17} aria-hidden="true" />
                    <span>Attached Official Letter (PDF)</span>
                  </h3>
                  <a href={pdfDownloadUrl} className={styles.downloadBtn}>
                    <Download size={15} aria-hidden="true" />
                    <span>Download PDF</span>
                  </a>
                </div>
                <iframe
                  src={pdfViewUrl}
                  title={letter.title}
                  className={styles.pdfFrame}
                />
              </div>
            )}

            <div className={styles.shareWrap}>
              <SharePostBar
                postTitle={letter.title}
                postDescription={letter.short_description}
                canonicalPath={`/whistleblower-desk/${encodeURIComponent(
                  letter.slug || letter.id
                )}`}
              />
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
