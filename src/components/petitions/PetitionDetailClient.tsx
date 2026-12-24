"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Loader2,
  MessageCircle,
  MessageSquare,
  X,
  ZoomIn,
} from "lucide-react";
import styles from "./petitions.module.css";
import PdfViewerModal from "./PdfViewerModal";
import {
  formatPetitionDate,
  resolveOfficialLetterPageCount,
  resolvePetitionImageUrl,
  type PublicPetition,
} from "./types";

interface PetitionDetailClientProps {
  idOrSlug: string;
}

export default function PetitionDetailClient({ idOrSlug }: PetitionDetailClientProps) {
  const [petition, setPetition] = useState<PublicPetition | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [activePdf, setActivePdf] = useState<{
    url: string;
    downloadUrl: string;
    title: string;
    pageCount?: number;
  } | null>(null);
  const [activeImage, setActiveImage] = useState<{
    url: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetch(`/api/petitions/${encodeURIComponent(idOrSlug)}`, {
      method: "GET",
      cache: "no-store",
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json?.success) {
          throw new Error(json?.error || "Petition not found.");
        }
        return json.data as PublicPetition;
      })
      .then((data) => {
        if (!active) return;
        setPetition(data);
        void fetch(`/api/petitions/${encodeURIComponent(idOrSlug)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "view" }),
        }).catch(() => {});
      })
      .catch((err: any) => {
        if (active) {
          setError(err?.message || "This petition is not publicly available.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [idOrSlug]);

  const trackShare = () => {
    void fetch(`/api/petitions/${encodeURIComponent(idOrSlug)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "share" }),
    }).catch(() => {});
  };

  const handleWhatsAppShare = () => {
    if (!petition) return;
    const url = typeof window !== "undefined" ? window.location.href : "";
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${petition.title}\n${url}`)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    trackShare();
  };

  const handleCopyLink = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      trackShare();
    } catch {
      // Ignore clipboard failures
    }
  };

  const docs = petition?.documents || [];
  const letterDocs = docs.filter(
    (d) =>
      d.document_kind === "OFFICIAL_LETTER" ||
      d.document_kind === "SUBMITTED_PETITION" ||
      d.document_kind === "SUPPORTING_DOC"
  );
  const replyDocs = docs.filter((d) => d.document_kind === "DEPARTMENT_REPLY");
  const relatedImages = docs.filter((d) => d.document_kind === "RELATED_IMAGE").slice(0, 3);
  const imageUrl = petition ? resolvePetitionImageUrl(petition) : null;
  const pageCount = petition ? resolveOfficialLetterPageCount(petition) : 0;

  return (
    <div className={styles.page}>
      <section className={`${styles.hero} ${styles.detailHero}`}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/" className={styles.breadcrumbLink}>
              Home
            </Link>
            <ChevronRight size={13} className={styles.breadcrumbSep} aria-hidden="true" />
            <Link href="/petitions" className={styles.breadcrumbLink}>
              Petitions
            </Link>
            <ChevronRight size={13} className={styles.breadcrumbSep} aria-hidden="true" />
            <span className={styles.breadcrumbCurrent} aria-current="page">
              {petition?.reference_number || "Petition Details"}
            </span>
          </nav>

          <div className={styles.detailHeroContent}>
            <h1 className={styles.detailHeroTitle}>
              {petition?.title || "Official Petition Dossier"}
            </h1>
            {petition && (
              <p className={styles.detailHeroSubtitle}>
                <span>Ref: {petition.reference_number}</span>
                {petition.incident_date && (
                  <span> • Incident Date: {formatPetitionDate(petition.incident_date)}</span>
                )}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className={styles.detailWrap}>
        <div className={styles.backLinkWrap}>
          <Link href="/petitions" className={styles.backLink}>
            <ChevronLeft size={16} />
            <span>Back to All Petitions</span>
          </Link>
        </div>

        {loading ? (
          <div className={styles.stateCard} role="status">
            <Loader2 size={28} className="animate-spin mx-auto text-[#062a4f]" />
            <h2 className={styles.stateTitle}>Loading Petition Dossier</h2>
            <p className={styles.stateText}>Fetching official petition records...</p>
          </div>
        ) : error || !petition ? (
          <div className={styles.stateCard} role="alert">
            <AlertCircle size={30} className="mx-auto text-rose-600" />
            <h2 className={styles.stateTitle}>Petition Not Found</h2>
            <p className={styles.stateText}>
              {error || "This petition may be a draft or no longer publicly available."}
            </p>
            <Link href="/petitions" className={styles.retryBtn}>
              Browse Published Petitions
            </Link>
          </div>
        ) : (
          <>
            <article className={styles.detailCard}>
              <div className={styles.detailTopBar}>
                <div className={styles.detailBadges}>
                  <span className={styles.cardCategory}>{petition.category}</span>
                  <span className={styles.cardDate}>
                    Ref: {petition.reference_number}
                  </span>
                  {pageCount > 0 && (
                    <span className={styles.pagesBadge}>
                      {pageCount} {pageCount === 1 ? "Page" : "Pages"}
                    </span>
                  )}
                </div>

                <div className={styles.detailShareGroup}>
                  <button
                    type="button"
                    onClick={handleWhatsAppShare}
                    className={styles.whatsappBtn}
                  >
                    <MessageCircle size={14} />
                    <span>Share on WhatsApp</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyLink()}
                    className={styles.copyBtn}
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copied ? "Copied!" : "Copy Link"}</span>
                  </button>
                </div>
              </div>

              {imageUrl && (
                <img
                  src={imageUrl}
                  alt={petition.title}
                  className={styles.detailHeroImg}
                />
              )}

              <p className={styles.detailDescription}>{petition.description}</p>

              {petition.content && (
                <div className={styles.detailContent}>{petition.content}</div>
              )}
            </article>

            {/* Official Petition Letters */}
            <section className={styles.docsSection}>
              <h2 className={styles.docsHeading}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <FileText size={20} />
                  Official Petition Letters ({letterDocs.length})
                </span>
              </h2>

              {letterDocs.length === 0 ? (
                <p style={{ fontSize: 13.5, color: "#7b8794" }}>
                  No official petition PDFs attached yet.
                </p>
              ) : (
                <div className={styles.docsList}>
                  {letterDocs.map((doc) => (
                    <div key={doc.id} className={styles.docRow}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "#062a4f" }}>
                          {doc.title}
                        </div>
                        <div style={{ fontSize: 12, color: "#7b8794", marginTop: 2 }}>
                          {doc.page_count} {doc.page_count === 1 ? "Page" : "Pages"} •{" "}
                          {(doc.file_size / 1024).toFixed(1)} KB
                        </div>
                      </div>

                      <div className={styles.docActions}>
                        <button
                          type="button"
                          onClick={() =>
                            setActivePdf({
                              url: `/api/petitions/documents/${encodeURIComponent(doc.id)}`,
                              downloadUrl: `/api/petitions/documents/${encodeURIComponent(doc.id)}?download=1`,
                              title: doc.title,
                              pageCount: doc.page_count,
                            })
                          }
                          className={styles.viewPdfBtn}
                        >
                          <ExternalLink size={13} />
                          <span>View Official Letters</span>
                        </button>
                        <a
                          href={`/api/petitions/documents/${encodeURIComponent(doc.id)}?download=1`}
                          download={doc.original_file_name}
                          className={styles.copyBtn}
                        >
                          <Download size={13} />
                          <span>Download</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Department Replies */}
            <section className={styles.docsSection}>
              <h2 className={styles.docsHeading}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <MessageSquare size={20} />
                  Department Reply Proof ({replyDocs.length})
                </span>
              </h2>

              {replyDocs.length === 0 ? (
                <p style={{ fontSize: 13.5, color: "#7b8794" }}>
                  Awaiting official response from concerned authorities.
                </p>
              ) : (
                <div className={styles.docsList}>
                  {replyDocs.map((doc) => (
                    <div key={doc.id} className={styles.docRow}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "#062a4f" }}>
                          {doc.title}
                        </div>
                        <div style={{ fontSize: 12, color: "#7b8794", marginTop: 2 }}>
                          {doc.reply_authority ? `${doc.reply_authority} • ` : ""}
                          {doc.reply_reference ? `Ref: ${doc.reply_reference} • ` : ""}
                          {doc.page_count} {doc.page_count === 1 ? "Page" : "Pages"}
                        </div>
                      </div>

                      <div className={styles.docActions}>
                        {doc.mime_type === "application/pdf" ? (
                          <button
                            type="button"
                            onClick={() =>
                              setActivePdf({
                                url: `/api/petitions/documents/${encodeURIComponent(doc.id)}`,
                                downloadUrl: `/api/petitions/documents/${encodeURIComponent(doc.id)}?download=1`,
                                title: doc.title,
                                pageCount: doc.page_count,
                              })
                            }
                            className={styles.viewPdfBtn}
                          >
                            <ExternalLink size={13} />
                            <span>View Reply</span>
                          </button>
                        ) : (
                          <a
                            href={`/api/petitions/documents/${encodeURIComponent(doc.id)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.viewPdfBtn}
                          >
                            <ExternalLink size={13} />
                            <span>View Reply</span>
                          </a>
                        )}
                        <a
                          href={`/api/petitions/documents/${encodeURIComponent(doc.id)}?download=1`}
                          download={doc.original_file_name}
                          className={styles.copyBtn}
                        >
                          <Download size={13} />
                          <span>Download</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Related Evidence & Case Images (Up to 3) */}
            <section className={styles.docsSection}>
              <h2 className={styles.docsHeading}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <ImageIcon size={20} />
                  Related Evidence &amp; Case Images ({relatedImages.length})
                </span>
              </h2>

              {relatedImages.length === 0 ? (
                <p style={{ fontSize: 13.5, color: "#7b8794" }}>
                  No related evidence images uploaded yet.
                </p>
              ) : (
                <div className={styles.relatedImagesGrid}>
                  {relatedImages.map((imgDoc, idx) => {
                    const imgSrc = `/api/petitions/documents/${encodeURIComponent(imgDoc.id)}`;
                    const imgTitle = imgDoc.title || `Related Image ${idx + 1}`;
                    return (
                      <button
                        key={imgDoc.id}
                        type="button"
                        onClick={() => setActiveImage({ url: imgSrc, title: imgTitle })}
                        className={styles.relatedImageCard}
                      >
                        <div className={styles.relatedImageWrap}>
                          <img
                            src={imgSrc}
                            alt={imgTitle}
                            className={styles.relatedImageThumb}
                            loading="lazy"
                          />
                          <span className={styles.relatedImageZoomPill}>
                            <ZoomIn size={12} />
                            <span>View Full Image</span>
                          </span>
                        </div>
                        <div className={styles.relatedImageCaption}>{imgTitle}</div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {activePdf && (
        <PdfViewerModal
          url={activePdf.url}
          downloadUrl={activePdf.downloadUrl}
          title={activePdf.title}
          pageCount={activePdf.pageCount}
          onClose={() => setActivePdf(null)}
        />
      )}

      {activeImage && (
        <div
          className={styles.lightboxOverlay}
          onClick={() => setActiveImage(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className={styles.lightboxCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.lightboxHeader}>
              <span>{activeImage.title}</span>
              <button
                type="button"
                onClick={() => setActiveImage(null)}
                className={styles.lightboxCloseBtn}
                aria-label="Close image preview"
              >
                <X size={16} />
              </button>
            </div>
            <img src={activeImage.url} alt={activeImage.title} className={styles.lightboxImg} />
          </div>
        </div>
      )}
    </div>
  );
}
