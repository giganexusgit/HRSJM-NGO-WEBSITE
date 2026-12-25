import Image from "next/image";
import Link from "next/link";
import {
  ShieldAlert,
  Flag,
  Gavel,
  Scale,
  Mail,
  RefreshCw,
  ExternalLink,
  Calendar,
  Smartphone,
} from "lucide-react";
import styles from "../refund-and-cancellation-policy/refund.module.css";

function GoldBulletIcon() {
  return (
    <svg
      className={styles.bulletIcon}
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="8" stroke="#d9a928" strokeWidth="2.2" />
      <circle cx="10" cy="10" r="3.5" fill="#d9a928" />
    </svg>
  );
}

export default function ChildSafetyStandardsPage() {
  return (
    <div className={styles.page}>
      {/* ── 1. Hero Banner: Child Safety Standards ─────────────────── */}
      <section
        className={styles.hero}
        aria-label="Child Safety Standards header"
      >
        <div className={styles.heroBgLayer}>
          <Image
            src="/assets/privacy_hero.jpg"
            alt="Child safety and digital protection standards at HRSJM"
            fill
            priority
            sizes="100vw"
            className={styles.heroBgImage}
          />
          <div className={styles.heroGradientOverlay} aria-hidden="true" />
        </div>

        <div className={styles.heroContainer}>
          <div className={styles.heroContent}>
            <div className={styles.heroEyebrowGroup}>
              <span className={styles.heroEyebrow}>SAFETY &amp; COMPLIANCE</span>
              <span className={styles.heroEyebrowUnderline} aria-hidden="true" />
            </div>
            <h1 className={styles.heroHeading}>
              Child Safety <span className={styles.heroGold}>Standards</span>
            </h1>
            <p className={styles.heroText}>
              Zero-tolerance policy against Child Sexual Abuse Material (CSAM)
              and Child Sexual Abuse and Exploitation (CSAE) across HRSJM mobile
              and web platforms.
            </p>
          </div>
        </div>
      </section>

      {/* ── 2. Introduction & Policy Metadata ──────────────────────── */}
      <section
        className={styles.introSection}
        aria-labelledby="intro-heading"
      >
        <div className={styles.container}>
          <h2 id="intro-heading" className={styles.sectionHeading}>
            Child Safety Standards — HRSJM
          </h2>
          <div className={styles.sectionUnderline} aria-hidden="true" />

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "16px 28px",
              marginBottom: "18px",
              fontSize: "14px",
              color: "#062a4f",
              fontWeight: 600,
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <Calendar size={16} color="#d9a928" aria-hidden="true" />
              <span>Effective Date: December 24, 2026</span>
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <Smartphone size={16} color="#d9a928" aria-hidden="true" />
              <span>
                Applies to: HRSJM (Human Rights &amp; Social Justice Mission)
                mobile and web application
              </span>
            </span>
          </div>

          <p className={styles.introCopy}>
            Human Rights &amp; Social Justice Mission (HRSJM) is committed to
            protecting minors (anyone under 18) and maintaining a safe civic and
            community platform. In alignment with Google Play&apos;s Child
            Safety Standards policy, we enforce a strict zero-tolerance stance
            against Child Sexual Abuse Material (CSAM) and Child Sexual Abuse
            and Exploitation (CSAE).
          </p>
        </div>
      </section>

      {/* ── 3. Policy Sections 1 to 6 ──────────────────────────────── */}
      <section
        className={styles.policySection}
        aria-label="Child Safety Standards clauses"
      >
        <div className={styles.container}>
          <div className={styles.cardsList}>
            {/* Section 1: Zero Tolerance & Prohibited Conduct */}
            <article
              className={styles.policyCard}
              aria-labelledby="safety-sec-1"
            >
              <div className={styles.cardMeta}>
                <span className={styles.numBadge}>1</span>
                <div className={styles.iconWrap} aria-hidden="true">
                  <ShieldAlert size={22} strokeWidth={1.9} />
                </div>
                <h3 id="safety-sec-1" className={styles.cardTitle}>
                  Zero Tolerance &amp; Prohibited Conduct
                </h3>
              </div>

              <div className={styles.cardContent}>
                <p className={styles.pointText} style={{ marginBottom: "14px" }}>
                  HRSJM strictly prohibits any content, behaviour, or misuse of
                  the platform involving CSAE or CSAM across all features
                  (including profiles, uploaded media, complaint attachments,
                  event submissions, and community interactions):
                </p>
                <div className={styles.bulletItem}>
                  <GoldBulletIcon />
                  <div className={styles.bulletTextGroup}>
                    <p className={styles.pointText}>
                      Producing, sharing, viewing, soliciting, or distributing
                      CSAM or CSAE material in any format (text, image, video,
                      audio, links, or AI-generated/altered media).
                    </p>
                  </div>
                </div>
                <div className={styles.bulletItem}>
                  <GoldBulletIcon />
                  <div className={styles.bulletTextGroup}>
                    <p className={styles.pointText}>
                      Grooming, sextortion, sexualisation of minors, or
                      facilitating child trafficking or exploitation.
                    </p>
                  </div>
                </div>
                <div className={styles.bulletItem}>
                  <GoldBulletIcon />
                  <div className={styles.bulletTextGroup}>
                    <p className={styles.pointText}>
                      Using HRSJM workflows or documents to endanger, abuse, or
                      exploit children.
                    </p>
                  </div>
                </div>
              </div>
            </article>

            {/* Section 2: In-App Reporting & Feedback Mechanism */}
            <article
              className={styles.policyCard}
              aria-labelledby="safety-sec-2"
            >
              <div className={styles.cardMeta}>
                <span className={styles.numBadge}>2</span>
                <div className={styles.iconWrap} aria-hidden="true">
                  <Flag size={22} strokeWidth={1.9} />
                </div>
                <h3 id="safety-sec-2" className={styles.cardTitle}>
                  In-App Reporting &amp; Feedback Mechanism
                </h3>
              </div>

              <div className={styles.cardContent}>
                <div className={styles.bulletItem}>
                  <GoldBulletIcon />
                  <div className={styles.bulletTextGroup}>
                    <p className={styles.pointText}>
                      Users can report safety concerns, suspected abuse, or
                      policy violations directly inside the HRSJM app through
                      our{" "}
                      <Link
                        href="/complaint"
                        style={{
                          color: "#062a4f",
                          fontWeight: 600,
                          textDecoration: "underline",
                        }}
                      >
                        support/complaint and feedback channels
                      </Link>
                      , or by contacting our safety team directly. When
                      submitting a report, please include relevant context (such
                      as screen/section, account or reference ID if applicable,
                      and date/time) without re-uploading or distributing
                      explicit material.
                    </p>
                  </div>
                </div>
              </div>
            </article>

            {/* Section 3: Response Protocol & Enforcement */}
            <article
              className={styles.policyCard}
              aria-labelledby="safety-sec-3"
            >
              <div className={styles.cardMeta}>
                <span className={styles.numBadge}>3</span>
                <div className={styles.iconWrap} aria-hidden="true">
                  <Gavel size={22} strokeWidth={1.9} />
                </div>
                <h3 id="safety-sec-3" className={styles.cardTitle}>
                  Response Protocol &amp; Enforcement
                </h3>
              </div>

              <div className={styles.cardContent}>
                <p className={styles.pointText} style={{ marginBottom: "14px" }}>
                  Upon receiving a credible report or becoming aware of potential
                  CSAM/CSAE on HRSJM, our team follows an escalation workflow:
                </p>
                <div className={styles.bulletItem}>
                  <GoldBulletIcon />
                  <div className={styles.bulletTextGroup}>
                    <p className={styles.pointText}>
                      Immediate removal or restriction of offending content where
                      feasible.
                    </p>
                  </div>
                </div>
                <div className={styles.bulletItem}>
                  <GoldBulletIcon />
                  <div className={styles.bulletTextGroup}>
                    <p className={styles.pointText}>
                      Suspension or permanent termination of accounts involved in
                      violations.
                    </p>
                  </div>
                </div>
                <div className={styles.bulletItem}>
                  <GoldBulletIcon />
                  <div className={styles.bulletTextGroup}>
                    <p className={styles.pointText}>
                      Preservation of relevant records where required by law.
                    </p>
                  </div>
                </div>
                <div className={styles.bulletItem}>
                  <GoldBulletIcon />
                  <div className={styles.bulletTextGroup}>
                    <p className={styles.pointText}>
                      Escalation to appropriate law-enforcement and statutory
                      authorities.
                    </p>
                  </div>
                </div>
              </div>
            </article>

            {/* Section 4: Legal Compliance & External Reporting Channels */}
            <article
              className={styles.policyCard}
              aria-labelledby="safety-sec-4"
            >
              <div className={styles.cardMeta}>
                <span className={styles.numBadge}>4</span>
                <div className={styles.iconWrap} aria-hidden="true">
                  <Scale size={22} strokeWidth={1.9} />
                </div>
                <h3 id="safety-sec-4" className={styles.cardTitle}>
                  Legal Compliance &amp; External Reporting Channels
                </h3>
              </div>

              <div className={styles.cardContent}>
                <p className={styles.pointText} style={{ marginBottom: "14px" }}>
                  HRSJM aims to comply with applicable child protection laws and
                  reporting obligations, including India&apos;s POCSO framework
                  and related cybercrime rules. If a child is in immediate
                  danger, contact local emergency services (<strong>112</strong>{" "}
                  in India) immediately. Reports can also be lodged through
                  official channels:
                </p>
                <div className={styles.bulletItem}>
                  <GoldBulletIcon />
                  <div className={styles.bulletTextGroup}>
                    <p className={styles.pointText}>
                      <strong>
                        National Cyber Crime Reporting Portal (India):
                      </strong>{" "}
                      <a
                        href="https://cybercrime.gov.in"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          color: "#062a4f",
                          fontWeight: 600,
                          textDecoration: "underline",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        https://cybercrime.gov.in
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    </p>
                  </div>
                </div>
                <div className={styles.bulletItem}>
                  <GoldBulletIcon />
                  <div className={styles.bulletTextGroup}>
                    <p className={styles.pointText}>
                      <strong>NCPCR / POCSO e-Box (India):</strong> Official
                      National Commission for Protection of Child Rights
                      reporting resources.
                    </p>
                  </div>
                </div>
              </div>
            </article>

            {/* Section 5: Designated Child Safety Point of Contact */}
            <article
              className={styles.policyCard}
              aria-labelledby="safety-sec-5"
            >
              <div className={styles.cardMeta}>
                <span className={styles.numBadge}>5</span>
                <div className={styles.iconWrap} aria-hidden="true">
                  <Mail size={22} strokeWidth={1.9} />
                </div>
                <h3 id="safety-sec-5" className={styles.cardTitle}>
                  Designated Child Safety Point of Contact
                </h3>
              </div>

              <div className={styles.cardContent}>
                <div className={styles.bulletItem}>
                  <GoldBulletIcon />
                  <div className={styles.bulletTextGroup}>
                    <p className={styles.pointText}>
                      For CSAM/CSAE compliance inquiries, escalations, or
                      law-enforcement coordination regarding HRSJM:
                    </p>
                  </div>
                </div>

                <div className={styles.contactCardsGrid}>
                  <div className={styles.contactCard}>
                    <div className={styles.contactCardIcon} aria-hidden="true">
                      <Mail size={18} strokeWidth={2} />
                    </div>
                    <div className={styles.contactCardBody}>
                      <h4 className={styles.contactCardLabel}>
                        Child Safety Contact Email
                      </h4>
                      <p className={styles.contactCardText}>
                        <a href="mailto:president.hrsjm@gmail.com">
                          president.hrsjm@gmail.com
                        </a>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </article>

            {/* Section 6: Policy Updates */}
            <article
              className={styles.policyCard}
              aria-labelledby="safety-sec-6"
            >
              <div className={styles.cardMeta}>
                <span className={styles.numBadge}>6</span>
                <div className={styles.iconWrap} aria-hidden="true">
                  <RefreshCw size={22} strokeWidth={1.9} />
                </div>
                <h3 id="safety-sec-6" className={styles.cardTitle}>
                  Policy Updates
                </h3>
              </div>

              <div className={styles.cardContent}>
                <div className={styles.bulletItem}>
                  <GoldBulletIcon />
                  <div className={styles.bulletTextGroup}>
                    <p className={styles.pointText}>
                      HRSJM reviews and updates these standards periodically to
                      reflect legal requirements and platform safety guidance;
                      the effective date at the top indicates the latest
                      revision.
                    </p>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
