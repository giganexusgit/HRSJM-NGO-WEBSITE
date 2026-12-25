import Link from "next/link";
import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { createOpenGraph, createTwitter } from "@/lib/seo";
import { fetchPublishedWhistleblowerLetters } from "@/lib/backendApi";
import WhistleblowerDeskClient from "@/components/whistleblower/WhistleblowerDeskClient";
import styles from "@/components/whistleblower/whistleblowerDesk.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Whistleblower Desk & Public Communications | HRSJM",
  description:
    "Official Whistleblower Desk of Human Rights and Social Justice Mission (HRSJM) featuring published letters, advisories, and public communications.",
  alternates: {
    canonical: "/whistleblower-desk",
  },
  openGraph: createOpenGraph({
    title: "Whistleblower Desk & Public Communications | HRSJM",
    description:
      "Official Whistleblower Desk of Human Rights and Social Justice Mission (HRSJM) featuring published letters, advisories, and public communications.",
    urlPath: "/whistleblower-desk",
    image: "/images/petitions/petitions-hero-1.jpg",
    imageAlt: "Whistleblower Desk | HRSJM",
  }),
  twitter: createTwitter({
    title: "Whistleblower Desk & Public Communications | HRSJM",
    description:
      "Official Whistleblower Desk of Human Rights and Social Justice Mission (HRSJM) featuring published letters and public communications.",
    image: "/images/petitions/petitions-hero-1.jpg",
  }),
};

export default async function WhistleblowerDeskPage() {
  const letters = await fetchPublishedWhistleblowerLetters();

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/" className={styles.breadcrumbLink}>
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className={styles.breadcrumbCurrent}>Whistleblower Desk</span>
          </nav>

          <p className={styles.eyebrow}>
            <ShieldAlert size={14} aria-hidden="true" />
            <span>Official Communications</span>
          </p>
          <h1 className={styles.heading}>Whistleblower Desk</h1>
          <p className={styles.subtitle}>
            Published letters, statutory advisories, and public-interest communications
            issued by the Human Rights &amp; Social Justice Mission (HRSJM).
          </p>
        </div>
      </section>

      <WhistleblowerDeskClient letters={letters} />
    </>
  );
}
