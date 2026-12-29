"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
} from "lucide-react";
import type { PublicMemberVerificationResult } from "@/lib/backendApi";
import styles from "./verify.module.css";

interface MemberVerificationClientProps {
  initialQuery?: string;
  initialResult?: PublicMemberVerificationResult | null;
}

function formatDateDisplay(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name: string): string {
  const parts = (name || "H").trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ""}${parts[parts.length - 1][0] || ""}`.toUpperCase();
}

export default function MemberVerificationClient({
  initialQuery = "",
  initialResult = null,
}: MemberVerificationClientProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [imgError, setImgError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (!cleaned) return;
    router.push(`/verify/${encodeURIComponent(cleaned)}`);
  };

  const result = initialResult;
  const status = result?.status;

  const statusStripClass =
    status === "ACTIVE"
      ? styles.statusValid
      : status === "EXPIRED"
        ? styles.statusExpired
        : styles.statusInvalid;

  const statusIconClass =
    status === "ACTIVE"
      ? styles.iconValid
      : status === "EXPIRED"
        ? styles.iconExpired
        : styles.iconInvalid;

  const statusPillClass =
    status === "ACTIVE"
      ? styles.pillValid
      : status === "EXPIRED"
        ? styles.pillExpired
        : styles.pillInvalid;

  const statusHeading =
    status === "ACTIVE"
      ? "Genuine & Active HRSJM Member"
      : status === "EXPIRED"
        ? "Membership Expired"
        : status === "REVOKED"
          ? "Membership Revoked / Inactive"
          : status === "ERROR"
            ? "Verification Temporarily Unavailable"
            : "Unrecognized Member ID";

  const statusBadgeLabel =
    status === "ACTIVE"
      ? "Verified Authentic"
      : status === "EXPIRED"
        ? "Expired"
        : status === "REVOKED"
          ? "Revoked / Inactive"
          : "Not Verified";

  return (
    <main className={styles.verifyPage}>
      <div className={styles.container}>
        {/* Official Header Banner */}
        <section className={styles.headerBanner}>
          <div className={styles.brandRow}>
            <div className={styles.logoWrap}>
              <img
                src="/logo.png"
                alt="HRSJM Official Seal"
                className={styles.logoImg}
              />
            </div>
            <div className={styles.brandText}>
              <h1 className={styles.orgTitle}>
                HRSJM Official Member Verification
              </h1>
              <p className={styles.orgTagline}>
                मानव अधिकार एवं सामाजिक न्याय मिशन
              </p>
            </div>
          </div>
          <p className={styles.pageSubtitle}>
            Central Registry authentication portal to verify the authenticity and
            active status of Human Rights and Social Justice Mission ID cards.
          </p>
        </section>

        {/* Search / Lookup Bar */}
        <section className={styles.searchCard} aria-label="Verify another Member ID">
          <form onSubmit={handleSubmit} className={styles.searchForm}>
            <div className={styles.searchInputWrap}>
              <Search size={18} className={styles.searchIcon} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter Member ID (e.g., HRSJM-94C15586 or HRSJM-MEM-...)"
                className={styles.searchInput}
                aria-label="Member ID"
              />
            </div>
            <button
              type="submit"
              disabled={!query.trim()}
              className={styles.searchBtn}
            >
              <ShieldCheck size={16} />
              <span>Verify ID</span>
            </button>
          </form>
        </section>

        {/* Verification Result Card */}
        {result && (
          <section className={styles.resultCard} aria-live="polite">
            <div className={`${styles.statusStrip} ${statusStripClass}`}>
              <div className={styles.statusLeft}>
                <div className={`${styles.statusIconBox} ${statusIconClass}`}>
                  {status === "ACTIVE" ? (
                    <ShieldCheck size={24} />
                  ) : status === "EXPIRED" ? (
                    <AlertTriangle size={24} />
                  ) : (
                    <ShieldX size={24} />
                  )}
                </div>
                <div>
                  <h2 className={styles.statusTitle}>{statusHeading}</h2>
                  <p className={styles.statusMessage}>{result.message}</p>
                </div>
              </div>

              <span className={`${styles.statusPill} ${statusPillClass}`}>
                {status === "ACTIVE" ? (
                  <CheckCircle2 size={14} />
                ) : (
                  <ShieldAlert size={14} />
                )}
                {statusBadgeLabel}
              </span>
            </div>

            {result.found ? (
              <div className={styles.memberBody}>
                {/* Member Identity Header */}
                <div className={styles.identityHeader}>
                  <div className={styles.avatarBox}>
                    {result.photo && !imgError ? (
                      <img
                        src={result.photo}
                        alt={result.name}
                        className={styles.avatarImg}
                        onError={() => setImgError(true)}
                      />
                    ) : (
                      <span>{getInitials(result.name)}</span>
                    )}
                  </div>

                  <div className={styles.identityMeta}>
                    <h3 className={styles.memberName}>{result.name}</h3>
                    <p className={styles.memberRole}>
                      {result.designation || result.role || "Member"}
                    </p>
                    <span className={styles.memberIdBadge}>
                      <BadgeCheck size={14} />
                      ID: {result.memberId}
                    </span>
                  </div>
                </div>

                {/* Required Details Grid */}
                <div className={styles.detailsGrid}>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Membership Status</span>
                    <span className={styles.detailValue}>
                      {status === "ACTIVE"
                        ? "Active & Genuine"
                        : status === "EXPIRED"
                          ? "Expired (Renewal Required)"
                          : "Revoked / Inactive"}
                    </span>
                  </div>

                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Category / Role</span>
                    <span className={styles.detailValue}>
                      {result.role || result.designation || "Official Member"}
                    </span>
                  </div>

                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Valid Till</span>
                    <span className={styles.detailValue}>
                      {result.isLifetime || !result.expiry
                        ? "Lifetime / Active"
                        : formatDateDisplay(result.expiry)}
                    </span>
                  </div>

                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Joined On</span>
                    <span className={styles.detailValue}>
                      {result.joinedOn ? formatDateDisplay(result.joinedOn) : "Verified Record"}
                    </span>
                  </div>

                  {(result.district || result.state) && (
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Jurisdiction</span>
                      <span className={styles.detailValue}>
                        {[result.district, result.state].filter(Boolean).join(", ")}
                      </span>
                    </div>
                  )}

                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Organization</span>
                    <span className={styles.detailValue}>
                      Human Rights and Social Justice Mission
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className={styles.notFoundBox}>
                <h3 className={styles.notFoundTitle}>
                  Record Could Not Be Verified
                </h3>
                <p className={styles.notFoundText}>
                  {result.message} Please double-check the Member ID printed on the
                  ID card or contact HRSJM Central Registry support if you believe
                  this is an error.
                </p>
              </div>
            )}

            <div className={styles.registryNotice}>
              <span>
                Checked against HRSJM Central Registry •{" "}
                {formatDateDisplay(result.checkedAt)}
              </span>
              <span>Only non-sensitive verification fields are displayed.</span>
            </div>
          </section>
        )}

        {/* Footer Navigation */}
        <div className={styles.footerActions}>
          <Link href="/" className={styles.secondaryLink}>
            <ArrowLeft size={16} />
            <span>Back to HRSJM Home</span>
          </Link>
          <Link href="/membership" className={styles.secondaryLink}>
            <span>Membership Portal</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
