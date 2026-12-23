"use client";

import { useState, type FormEvent } from "react";
import {
  Trash2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Mail,
  ListChecks,
} from "lucide-react";
import styles from "./deleteAccount.module.css";

export default function DeleteAccountPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!identifier.trim() || !password) {
      setError("Please enter your registered email or mobile number and password.");
      return;
    }
    if (!confirmed) {
      setError("Please confirm that you want to permanently delete your account.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/delete-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        setError(data?.error || "Could not delete account. Please check your credentials.");
      } else {
        setSuccessMsg(
          data?.message ||
            "Your HRSJM account and personal data have been deleted."
        );
        setIdentifier("");
        setPassword("");
        setConfirmed(false);
      }
    } catch {
      setError("Network error while connecting to HRSJM servers. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      {/* ── 1. Hero Banner ─────────────────────────────────────────────── */}
      <section className={styles.hero}>
        <div className={styles.heroContainer}>
          <div className={styles.heroContent}>
            <div className={styles.heroEyebrowGroup}>
              <span className={styles.heroEyebrow}>ACCOUNT &amp; DATA</span>
              <span className={styles.heroEyebrowUnderline} aria-hidden="true" />
            </div>
            <h1 className={styles.heroHeading}>
              Delete Your <span className={styles.heroGold}>HRSJM Account</span>
            </h1>
            <p className={styles.heroText}>
              Applies to the <strong>HRSJM</strong> mobile application and website
              operated by <strong>Human Rights And Social Justice Mission</strong>.
              Permanently delete your account and personal information below.
            </p>
          </div>
        </div>
      </section>

      {/* ── 2. Steps & Data Retention Cards ───────────────────────────── */}
      <section className={`${styles.section} ${styles.sectionCream}`}>
        <div className={styles.container}>
          <div className={styles.infoGrid}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <span className={styles.iconBadge}>
                  <ListChecks size={20} />
                </span>
                <h2 className={styles.cardTitle}>How to Request Deletion</h2>
              </div>
              <ol className={styles.stepsList}>
                <li>
                  Enter the <strong>email address or mobile number</strong> and{" "}
                  <strong>password</strong> associated with your HRSJM account in
                  the form below.
                </li>
                <li>
                  Check the confirmation box and click{" "}
                  <strong>Delete My Account</strong>.
                </li>
                <li>
                  Your account is deactivated immediately, all active sessions are
                  signed out, and your personal profile data is removed.
                </li>
              </ol>
            </div>

            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <span className={styles.iconBadge}>
                  <ShieldCheck size={20} />
                </span>
                <h2 className={styles.cardTitle}>Data Deleted vs. Retained</h2>
              </div>
              <ul className={styles.retentionList}>
                <li>
                  <strong>Deleted immediately:</strong> Full name, email address,
                  mobile number, profile photo, date of birth, gender, residential
                  address, and login sessions.
                </li>
                <li>
                  <strong>Retained for legal compliance:</strong> Statutory donation
                  and 80G tax receipt records and anonymized audit logs required
                  under applicable Indian regulations.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. Self-Service Form & Support Contact ────────────────────── */}
      <section className={`${styles.section} ${styles.sectionWhite}`}>
        <div className={styles.container}>
          <div className={styles.formWrap}>
            <div className={styles.formCard}>
              <h2 className={styles.sectionHeading}>
                Self-Service Account Deletion
              </h2>
              <div className={styles.sectionUnderline} aria-hidden="true" />
              <p className={styles.formSubtext}>
                Verify your credentials to permanently delete your HRSJM account and
                personal data.
              </p>

              {successMsg ? (
                <div className={styles.alertSuccess} role="status">
                  <CheckCircle2 size={20} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <p className={styles.alertSuccessTitle}>Account Deleted</p>
                    <p className={styles.alertSuccessBody}>{successMsg}</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className={styles.form}>
                  {error && (
                    <div className={styles.alertError} role="alert">
                      <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className={styles.fieldGroup}>
                    <label htmlFor="identifier" className={styles.label}>
                      Registered Email or Mobile Number
                    </label>
                    <input
                      id="identifier"
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="you@example.com or 10-digit mobile number"
                      className={styles.input}
                      required
                    />
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="password" className={styles.label}>
                      Account Password
                    </label>
                    <input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={styles.input}
                      required
                    />
                  </div>

                  <label className={styles.checkboxRow}>
                    <input
                      type="checkbox"
                      checked={confirmed}
                      onChange={(e) => setConfirmed(e.target.checked)}
                      className={styles.checkbox}
                    />
                    <span>
                      I understand this action is permanent, will sign me out of the
                      HRSJM app, and will delete my personal account data.
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={loading}
                    className={styles.submitBtn}
                  >
                    <Trash2 size={16} />
                    {loading ? "Deleting Account..." : "Delete My Account"}
                  </button>
                </form>
              )}
            </div>

            <div className={styles.supportCard}>
              <span className={styles.iconBadge}>
                <Mail size={18} />
              </span>
              <div>
                <p className={styles.supportTitle}>
                  Unable to access your password?
                </p>
                <p className={styles.supportBody}>
                  Email{" "}
                  <a
                    href="mailto:enquiry@hrsjm.org?subject=Account%20Deletion%20Request"
                    className={styles.supportLink}
                  >
                    enquiry@hrsjm.org
                  </a>{" "}
                  from your registered email address with the subject{" "}
                  <em>&ldquo;Account Deletion Request&rdquo;</em>. Requests are
                  processed within 7 business days.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
