"use client";

import { useState, type FormEvent } from "react";
import { Trash2, ShieldCheck, CheckCircle2, AlertCircle, Mail } from "lucide-react";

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
    <main className="min-h-screen bg-[#FAF7F0] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <section className="bg-white rounded-2xl border border-[#DCE4EC] p-6 sm:p-8 shadow-sm">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEF2F2] text-[#B91C1C] text-xs font-semibold mb-4">
            <Trash2 className="w-3.5 h-3.5" />
            Account &amp; Data Deletion
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#082046]">
            Delete Your HRSJM Account
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#475569] leading-relaxed">
            This page applies to the <strong>HRSJM</strong> mobile application and
            website operated by <strong>Human Rights And Social Justice Mission</strong>.
            You can permanently delete your account and personal data immediately
            using the form below, or by contacting our support team.
          </p>
        </section>

        {/* Steps & Data Retention Info */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#DCE4EC] p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#082046] mb-3">
              How to Request Deletion
            </h2>
            <ol className="list-decimal list-inside space-y-2 text-sm text-[#475569]">
              <li>
                Enter the <strong>email address or mobile number</strong> and{" "}
                <strong>password</strong> associated with your HRSJM account below.
              </li>
              <li>Check the confirmation box and click <strong>Delete My Account</strong>.</li>
              <li>
                Your account is deactivated immediately, all active sessions are signed
                out, and your personal profile data is removed.
              </li>
            </ol>
          </div>

          <div className="bg-white rounded-2xl border border-[#DCE4EC] p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-[#082046]" />
              <h2 className="text-lg font-bold text-[#082046]">
                Data Deleted vs. Retained
              </h2>
            </div>
            <ul className="space-y-2 text-sm text-[#475569]">
              <li>
                <strong>Deleted immediately:</strong> Full name, email address, mobile
                number, profile photo, date of birth, gender, residential address, and
                login tokens.
              </li>
              <li>
                <strong>Retained for legal compliance:</strong> Statutory donation and
                80G tax receipt records and anonymized audit logs required under
                applicable Indian regulations.
              </li>
            </ul>
          </div>
        </section>

        {/* Self-service Deletion Form */}
        <section className="bg-white rounded-2xl border border-[#DCE4EC] p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-bold text-[#082046] mb-1">
            Self-Service Account Deletion
          </h2>
          <p className="text-sm text-[#64748B] mb-6">
            Verify your credentials to permanently delete your HRSJM account.
          </p>

          {successMsg ? (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Account Deleted</p>
                <p className="mt-1">{successMsg}</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="identifier"
                  className="block text-sm font-semibold text-[#082046] mb-1.5"
                >
                  Registered Email or Mobile Number
                </label>
                <input
                  id="identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com or 10-digit mobile number"
                  className="w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#082046]"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-[#082046] mb-1.5"
                >
                  Account Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#082046]"
                  required
                />
              </div>

              <label className="flex items-start gap-2.5 text-sm text-[#334155] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-[#CBD5E1]"
                />
                <span>
                  I understand this action is permanent, will sign me out of the HRSJM
                  app, and will delete my personal account data.
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 text-white font-semibold text-sm px-6 py-3 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                {loading ? "Deleting Account..." : "Delete My Account"}
              </button>
            </form>
          )}
        </section>

        {/* Alternative Contact */}
        <section className="bg-white rounded-2xl border border-[#DCE4EC] p-6 shadow-sm flex items-start gap-3">
          <Mail className="w-5 h-5 text-[#082046] shrink-0 mt-0.5" />
          <div className="text-sm text-[#475569]">
            <p className="font-semibold text-[#082046]">
              Unable to access your password?
            </p>
            <p className="mt-1">
              Email{" "}
              <a
                href="mailto:enquiry@hrsjm.org?subject=Account%20Deletion%20Request"
                className="text-[#082046] font-semibold underline"
              >
                enquiry@hrsjm.org
              </a>{" "}
              from your registered email address with the subject{" "}
              <em>&ldquo;Account Deletion Request&rdquo;</em>. Requests are processed
              within 7 business days.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
