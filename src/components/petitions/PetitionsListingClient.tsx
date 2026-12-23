"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronRight,
  Copy,
  FileText,
  Loader2,
  MessageCircle,
  RefreshCw,
  Search,
} from "lucide-react";
import styles from "./petitions.module.css";
import PdfViewerModal from "./PdfViewerModal";
import {
  DEFAULT_PETITION_CATEGORIES,
  formatPetitionDate,
  resolveOfficialLetterPageCount,
  resolveOfficialLetterViewUrl,
  resolvePetitionImageUrl,
  type PublicPetition,
  type PublicPetitionsListResponse,
} from "./types";

const ITEMS_PER_PAGE = 9;

export default function PetitionsListingClient() {
  const [petitions, setPetitions] = useState<PublicPetition[]>([]);
  const [categories, setCategories] = useState<string[]>(DEFAULT_PETITION_CATEGORIES);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activePdf, setActivePdf] = useState<{
    url: string;
    downloadUrl: string;
    title: string;
    pageCount?: number;
  } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchPetitions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", String(ITEMS_PER_PAGE));
      params.set("sort", "newest");
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (selectedCategory && selectedCategory !== "All") {
        params.set("category", selectedCategory);
      }

      const res = await fetch(`/api/petitions?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Failed to load petitions.");
      }

      const payload: PublicPetitionsListResponse = json.data;
      setPetitions(payload.items || []);
      setTotalCount(payload.totalCount || 0);

      if (payload.categories && payload.categories.length > 0) {
        const merged = Array.from(
          new Set([...DEFAULT_PETITION_CATEGORIES, ...payload.categories])
        );
        setCategories(merged);
      }
    } catch (err: any) {
      setError(err?.message || "Unable to load published petitions right now.");
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, selectedCategory]);

  useEffect(() => {
    void fetchPetitions();
  }, [fetchPetitions]);

  const totalPages = Math.max(1, Math.ceil(totalCount / ITEMS_PER_PAGE));

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    for (let i = 1; i <= totalPages; i += 1) {
      pages.push(i);
    }
    return pages;
  }, [totalPages]);

  const getPublicDetailUrl = (petition: PublicPetition): string => {
    const path = `/petitions/${encodeURIComponent(petition.slug || petition.id)}`;
    if (typeof window !== "undefined") {
      return `${window.location.origin}${path}`;
    }
    return path;
  };

  const trackShare = async (petition: PublicPetition) => {
    try {
      await fetch(`/api/petitions/${encodeURIComponent(petition.slug || petition.id)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "share" }),
      });
    } catch {
      // Non-blocking share analytics
    }
  };

  const handleWhatsAppShare = (petition: PublicPetition) => {
    const detailUrl = getPublicDetailUrl(petition);
    const message = `${petition.title}\n${detailUrl}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    void trackShare(petition);
  };

  const handleCopyLink = async (petition: PublicPetition) => {
    const detailUrl = getPublicDetailUrl(petition);
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(detailUrl);
      } else {
        const input = document.createElement("input");
        input.value = detailUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        input.remove();
      }
      setCopiedId(petition.id);
      setTimeout(() => setCopiedId((prev) => (prev === petition.id ? null : prev)), 2000);
      void trackShare(petition);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    setPage(1);
  };

  return (
    <div className={styles.page}>
      {/* Hero Banner */}
      <section className={styles.hero} aria-labelledby="petitions-hero-title">
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/" className={styles.breadcrumbLink}>
              Home
            </Link>
            <ChevronRight size={13} className={styles.breadcrumbSep} aria-hidden="true" />
            <span className={styles.breadcrumbCurrent} aria-current="page">
              Petitions
            </span>
          </nav>

          <div className={styles.heroContent}>
            <p className={styles.heroEyebrow}>
              <span className={styles.heroEyebrowDot} aria-hidden="true" />
              Public Advocacy &amp; Legal Action
            </p>
            <h1 id="petitions-hero-title" className={styles.heroTitle}>
              Petitions &amp;{" "}
              <span className={styles.heroTitleGold}>Public Campaigns</span>
            </h1>
            <p className={styles.heroSubtitle}>
              Official complaints, representations, and petitions launched by HRSJM on behalf of
              communities.
            </p>
          </div>
        </div>
      </section>

      {/* Search & Category Filter Card */}
      <div className={styles.filterWrap}>
        <div className={styles.filterCard}>
          <div className={styles.searchRow}>
            <Search size={17} className={styles.searchIcon} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search petitions..."
              aria-label="Search petitions by title or summary"
              className={styles.searchInput}
            />
          </div>

          <div className={styles.categoriesBlock}>
            <div className={styles.categoriesLabel}>Browse Categories:</div>
            <div className={styles.categoryPills} role="group" aria-label="Petition categories">
              {["All", ...categories].map((cat) => {
                const isActive = selectedCategory.toLowerCase() === cat.toLowerCase();
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategorySelect(cat)}
                    className={`${styles.categoryPill} ${
                      isActive ? styles.categoryPillActive : ""
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Petitions Listing */}
      <section className={styles.listingSection} aria-label="Published petitions">
        {loading ? (
          <div className={styles.stateCard} role="status">
            <Loader2 size={28} className="animate-spin mx-auto text-[#062a4f]" />
            <h2 className={styles.stateTitle}>Loading Petitions</h2>
            <p className={styles.stateText}>
              Fetching verified public petitions and official campaign records...
            </p>
          </div>
        ) : error ? (
          <div className={styles.stateCard} role="alert">
            <AlertCircle size={30} className="mx-auto text-rose-600" />
            <h2 className={styles.stateTitle}>Unable to Load Petitions</h2>
            <p className={styles.stateText}>{error}</p>
            <button
              type="button"
              onClick={() => void fetchPetitions()}
              className={styles.retryBtn}
            >
              <RefreshCw size={14} />
              <span>Try Again</span>
            </button>
          </div>
        ) : petitions.length === 0 ? (
          <div className={styles.stateCard}>
            <FileText size={30} className="mx-auto text-[#7b8794]" />
            <h2 className={styles.stateTitle}>No Petitions Found</h2>
            <p className={styles.stateText}>
              {debouncedSearch || selectedCategory !== "All"
                ? "No published petitions match your current search or category filter."
                : "No published petitions are available right now. Please check back soon."}
            </p>
            {(debouncedSearch || selectedCategory !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setDebouncedSearch("");
                  setSelectedCategory("All");
                  setPage(1);
                }}
                className={styles.retryBtn}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className={styles.metaBar}>
              <span>
                Showing <strong>{petitions.length}</strong> of <strong>{totalCount}</strong>{" "}
                published {totalCount === 1 ? "petition" : "petitions"}
              </span>
              {totalPages > 1 && (
                <span>
                  Page {page} of {totalPages}
                </span>
              )}
            </div>

            <div className={styles.grid}>
              {petitions.map((petition) => {
                const imageUrl = resolvePetitionImageUrl(petition);
                const pdfUrl = resolveOfficialLetterViewUrl(petition);
                const pageCount = resolveOfficialLetterPageCount(petition);
                const displayDate = formatPetitionDate(
                  petition.incident_date || petition.published_at || petition.created_at
                );
                const detailHref = `/petitions/${encodeURIComponent(
                  petition.slug || petition.id
                )}`;

                return (
                  <article key={petition.id} className={styles.card}>
                    <Link href={detailHref} className={styles.cardMedia}>
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={petition.title}
                          className={styles.cardImg}
                          loading="lazy"
                        />
                      ) : (
                        <div className={styles.cardPlaceholder}>
                          <FileText size={28} />
                          <span>HRSJM Official Petition</span>
                        </div>
                      )}
                    </Link>

                    <div className={styles.cardBody}>
                      <div className={styles.cardMeta}>
                        <span className={styles.cardCategory}>{petition.category}</span>
                        {displayDate && (
                          <span className={styles.cardDate}>• Date: {displayDate}</span>
                        )}
                      </div>

                      <h2 className={styles.cardTitle}>
                        <Link href={detailHref} className={styles.cardTitleLink}>
                          {petition.title}
                        </Link>
                      </h2>

                      <p className={styles.cardSummary}>{petition.description}</p>

                      <div className={styles.cardFooter}>
                        <div className={styles.cardActionsLeft}>
                          {pdfUrl ? (
                            <button
                              type="button"
                              onClick={() =>
                                setActivePdf({
                                  url: pdfUrl,
                                  downloadUrl: `${pdfUrl}?download=1`,
                                  title: petition.title,
                                  pageCount,
                                })
                              }
                              className={styles.viewPdfBtn}
                            >
                              View Official Letters
                            </button>
                          ) : (
                            <Link href={detailHref} className={styles.viewPdfBtn}>
                              View Petition
                            </Link>
                          )}

                          <span className={styles.pagesBadge}>
                            {pageCount > 0
                              ? `${pageCount} ${pageCount === 1 ? "Page" : "Pages"}`
                              : "PDF"}
                          </span>
                        </div>

                        <div className={styles.shareGroup}>
                          <span className={styles.shareLabel}>Share:</span>
                          <button
                            type="button"
                            onClick={() => handleWhatsAppShare(petition)}
                            className={styles.whatsappBtn}
                            aria-label={`Share ${petition.title} on WhatsApp`}
                          >
                            <MessageCircle size={13} />
                            <span>Share on WhatsApp</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleCopyLink(petition)}
                            className={styles.copyBtn}
                            aria-label={`Copy link to ${petition.title}`}
                          >
                            {copiedId === petition.id ? (
                              <>
                                <Check size={13} />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy size={13} />
                                <span>Copy Link</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {totalPages > 1 && (
              <nav className={styles.pagination} aria-label="Petitions pagination">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className={styles.pageBtn}
                >
                  Previous
                </button>

                {pageNumbers.map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPage(num)}
                    aria-current={num === page ? "page" : undefined}
                    className={`${styles.pageBtn} ${
                      num === page ? styles.pageBtnActive : ""
                    }`}
                  >
                    {num}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className={styles.pageBtn}
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </section>

      {activePdf && (
        <PdfViewerModal
          url={activePdf.url}
          downloadUrl={activePdf.downloadUrl}
          title={activePdf.title}
          pageCount={activePdf.pageCount}
          onClose={() => setActivePdf(null)}
        />
      )}
    </div>
  );
}
