"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, FileText, Search, ArrowRight } from "lucide-react";
import type { BackendWhistleblowerLetter } from "@/lib/backendApi";
import styles from "./whistleblowerDesk.module.css";

interface WhistleblowerDeskClientProps {
  letters: BackendWhistleblowerLetter[];
}

export default function WhistleblowerDeskClient({
  letters,
}: WhistleblowerDeskClientProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return letters;
    return letters.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.short_description.toLowerCase().includes(q) ||
        (item.reference_number || "").toLowerCase().includes(q)
    );
  }, [letters, search]);

  return (
    <section className={styles.mainSection} aria-label="Published Whistleblower Letters">
      <div className={styles.container}>
        <div className={styles.toolbar}>
          <p className={styles.countText}>
            Showing {filtered.length} published{" "}
            {filtered.length === 1 ? "letter" : "letters"}
          </p>

          <label className={styles.searchBox}>
            <Search size={16} color="#64748b" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search letters by title, reference or keyword..."
              className={styles.searchInput}
              aria-label="Search whistleblower letters"
            />
          </label>
        </div>

        {filtered.length === 0 ? (
          <div className={styles.emptyCard}>
            No published whistleblower letters match your search.
          </div>
        ) : (
          <ul className={styles.grid}>
            {filtered.map((letter) => {
              const href = `/whistleblower-desk/${encodeURIComponent(
                letter.slug || letter.id
              )}`;
              const dateLabel = letter.published_at || letter.created_at;
              return (
                <li key={letter.id} className={styles.card}>
                  <div className={styles.cardMeta}>
                    {letter.reference_number && (
                      <span className={styles.refBadge}>{letter.reference_number}</span>
                    )}
                    {dateLabel && (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        <Calendar size={13} aria-hidden="true" />
                        {new Date(dateLabel).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    )}
                  </div>

                  <h2 className={styles.cardTitle}>{letter.title}</h2>
                  <p className={styles.cardDesc}>{letter.short_description}</p>

                  <div className={styles.cardFooter}>
                    <span className={styles.pdfTag}>
                      {letter.pdf_url ? (
                        <>
                          <FileText size={14} aria-hidden="true" />
                          <span>PDF Attached</span>
                        </>
                      ) : (
                        <span>Public Communication</span>
                      )}
                    </span>

                    <Link href={href} className={styles.viewLink}>
                      <span>View Letter</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
