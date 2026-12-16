"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CreditCard,
  HandCoins,
  Heart,
  Landmark,
  Lock,
  RefreshCw,
  Scale,
  Sparkles,
  Users,
  Loader2,
  MapPin,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { launchCashfreeCheckout } from "@/lib/cashfreeCheckout";
import { formatEventDate, type BackendEvent } from "@/lib/backendApi";
import styles from "./donation.module.css";

const amountOptions = [
  { value: 500, label: "₹500", description: "Supports awareness programs" },
  { value: 1000, label: "₹1,000", description: "Helps provide legal guidance" },
  {
    value: 5000,
    label: "₹5,000",
    description: "Supports community development",
    popular: true,
  },
  { value: 10000, label: "₹10,000", description: "Funds advocacy campaigns" },
];

const quickAmounts = [2500, 5000, 25000];

const supportPoints = [
  { icon: Users, text: "Support vulnerable communities" },
  { icon: Scale, text: "Enable legal aid and counselling" },
  { icon: BookOpen, text: "Fund awareness and education programs" },
  { icon: Landmark, text: "Strengthen grassroots initiatives" },
  { icon: RefreshCw, text: "Help create long-term, systemic change" },
];

const paymentMarks = ["UPI", "VISA", "Mastercard", "RuPay"];

const formatINR = (value: number) =>
  `₹${new Intl.NumberFormat("en-IN").format(value)}`;

export default function DonationForm() {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(5000);
  const [customValue, setCustomValue] = useState("5000");
  const [donationFrequency, setDonationFrequency] = useState<"ONE_TIME" | "MONTHLY">("ONE_TIME");
  const [donorName, setDonorName] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Dynamic campaign and event states
  const [selectedCause, setSelectedCause] = useState<string>("General Support & Human Rights Protection");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedEventDetails, setSelectedEventDetails] = useState<BackendEvent | null>(null);
  const [upcomingEvents, setUpcomingEvents] = useState<BackendEvent[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);

  const [message, setMessage] = useState<{
    type: "error" | "info";
    text: string;
  } | null>(null);
  const customInputRef = useRef<HTMLInputElement>(null);

  // 1. Fetch upcoming events from central database
  useEffect(() => {
    let isMounted = true;
    async function fetchEvents() {
      setIsLoadingEvents(true);
      try {
        const res = await fetch("/api/events?status=UPCOMING&limit=30", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.success && Array.isArray(data.items)) {
            const donationEvents = data.items.filter((ev: BackendEvent) => Boolean(ev.is_donation_enabled));
            setUpcomingEvents(donationEvents);
          }
        }
      } catch (err) {
        console.warn("Could not fetch database events for donation opportunities:", err);
      } finally {
        if (isMounted) setIsLoadingEvents(false);
      }
    }
    fetchEvents();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Read query params (amount, cause, event_id, name, phone, email)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(window.location.search);
      const paramAmount = searchParams.get("amount");
      const paramName = searchParams.get("name");
      const paramPhone = searchParams.get("phone");
      const paramEmail = searchParams.get("email");
      const paramCause = searchParams.get("cause");
      const paramEventId = searchParams.get("event_id");

      if (paramAmount) {
        const parsed = parseInt(paramAmount, 10);
        if (!isNaN(parsed) && parsed > 0) {
          queueMicrotask(() => {
            setSelectedAmount(parsed);
            setCustomValue(String(parsed));
          });
        }
      }
      queueMicrotask(() => {
        if (paramName) setDonorName(paramName);
        if (paramPhone) setDonorPhone(paramPhone);
        if (paramEmail) setDonorEmail(paramEmail);
        if (paramCause) setSelectedCause(paramCause);
      });
      if (paramEventId) {
        // Look up event details and verify donation availability
        fetch(`/api/events/${encodeURIComponent(paramEventId)}`)
          .then((r) => r.json())
          .then((d) => {
            if (d.success && d.event) {
              if (Boolean(d.event.is_donation_enabled)) {
                setSelectedEventId(paramEventId);
                setSelectedEventDetails(d.event);
                if (!paramCause) {
                  setSelectedCause(`Event: ${d.event.title}`);
                }
              } else {
                setMessage({
                  type: "error",
                  text: `Donations are not enabled for "${d.event.title}". You are redirected to our general support fund.`,
                });
                setSelectedEventId(null);
                setSelectedEventDetails(null);
                setSelectedCause("General Support & Human Rights Protection");
              }
            }
          })
          .catch(() => {});
      }

      if (window.location.hash === "#donate" || paramAmount || paramEventId || paramCause) {
        const el = document.getElementById("donate");
        if (el) {
          const timer = setTimeout(() => {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 120);
          return () => clearTimeout(timer);
        }
      }
    }
  }, []);

  // When user selects a campaign / event from selector
  const handleCauseChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === "GENERAL") {
      setSelectedCause("General Support & Human Rights Protection");
      setSelectedEventId(null);
      setSelectedEventDetails(null);
    } else if (val.startsWith("EVENT:")) {
      const eventId = val.replace("EVENT:", "");
      const matched = upcomingEvents.find((ev) => ev.id === eventId);
      setSelectedEventId(eventId);
      if (matched) {
        setSelectedCause(`Event: ${matched.title}`);
        setSelectedEventDetails(matched);
      } else {
        setSelectedCause("Event Support");
      }
    } else {
      setSelectedCause(val);
      setSelectedEventId(null);
      setSelectedEventDetails(null);
    }
    setMessage(null);
  };

  const selectAmount = (value: number) => {
    setSelectedAmount(value);
    setCustomValue(String(value));
    setMessage(null);
  };

  const selectQuickAmount = (value: number) => {
    setSelectedAmount(value);
    setCustomValue(String(value));
    setMessage(null);
  };

  const onCustomChange = (event: ChangeEvent<HTMLInputElement>) => {
    const digits = event.target.value.replace(/\D/g, "").slice(0, 9);
    setCustomValue(digits);
    setSelectedAmount(digits ? Number(digits) : null);
    setMessage(null);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = selectedAmount ?? (customValue ? Number(customValue) : null);
    if (!amount || amount < 10) {
      setMessage({
        type: "error",
        text: "Please choose or enter a valid donation amount (minimum ₹10).",
      });
      return;
    }

    if (!agreeTerms) {
      setMessage({
        type: "error",
        text: "Please accept the Terms & Conditions to proceed with the donation.",
      });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      if (donationFrequency === "MONTHLY") {
        const res = await fetch("/api/donation/subscription", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount,
            frequency: "MONTHLY",
            donorName: isAnonymous
              ? "Anonymous Donor"
              : donorName.trim() || "Kind Citizen",
            donorMobile: donorPhone.trim() || undefined,
            donorEmail: donorEmail.trim() || undefined,
            cause: selectedCause || "General Support & Human Rights Protection",
            eventId: selectedEventId || undefined,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          setMessage({
            type: "error",
            text:
              data.error ||
              "Failed to initialize recurring AutoPay session. Please try again.",
          });
          return;
        }

        const sessionId = data.subscription?.subscription_session_id;
        if (sessionId) {
          setMessage({
            type: "info",
            text: "Opening Cashfree secure payment gateway...",
          });
          const subResult = await launchCashfreeCheckout({
            paymentSessionId: sessionId,
            redirectTarget: "_modal",
          });

          if (subResult?.error) {
            setMessage({
              type: "error",
              text: subResult.error.message || "Payment cancelled. Please try again.",
            });
            setSubmitting(false);
            return;
          }

          if (data.subscription?.subscription_id) {
            window.location.href = `/payments/callback?sub_id=${encodeURIComponent(data.subscription.subscription_id)}`;
          }
        } else {
          setMessage({
            type: "error",
            text: "Could not create payment gateway session. Please try again.",
          });
          setSubmitting(false);
        }
        return;
      }

      // One-time standard donation
      const res = await fetch("/api/donation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          donorName: isAnonymous
            ? "Anonymous Donor"
            : donorName.trim() || "Kind Citizen",
          donorMobile: donorPhone.trim() || undefined,
          donorEmail: donorEmail.trim() || undefined,
          isAnonymous,
          cause: selectedCause || "General Support & Human Rights Protection",
          eventId: selectedEventId || undefined,
          remark: selectedEventDetails
            ? `Website Donation for Event: ${selectedEventDetails.title} (${selectedEventDetails.location})`
            : "Donation from Public Website",
          source: "Website",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setMessage({
          type: "error",
          text: data.error || "Failed to process donation. Please try again.",
        });
        return;
      }

      if (data.cashfreeOrder?.payment_session_id) {
        setMessage({
          type: "info",
          text: "Opening Cashfree secure payment gateway...",
        });
        const checkoutResult = await launchCashfreeCheckout({
          paymentSessionId: data.cashfreeOrder.payment_session_id,
          redirectTarget: "_modal",
        });

        if (checkoutResult?.error) {
          console.warn("Cashfree checkout interaction:", checkoutResult.error);
          setMessage({
            type: "error",
            text: checkoutResult.error.message || "Payment cancelled. Please try again.",
          });
          setSubmitting(false);
          return;
        }

        if (checkoutResult?.redirect) {
          return;
        }

        // On successful completion, redirect to callback verification receipt page
        if (data.cashfreeOrder?.order_id) {
          window.location.href = `/payments/callback?order_id=${encodeURIComponent(data.cashfreeOrder.order_id)}`;
        }
      } else {
        setMessage({
          type: "error",
          text: "Could not create payment gateway session. Please try again.",
        });
        setSubmitting(false);
      }
    } catch (err: any) {
      setMessage({
        type: "error",
        text: "Network error. Unable to connect to payment server. Please retry.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="donate" className={styles.donate} aria-labelledby="donate-heading">
      <div className={styles.container}>
        <div className={styles.donateLayout}>
          <div className={styles.donateIntro}>
            <p className={styles.eyebrowGold}>Why Donate</p>
            <h2 id="donate-heading" className={styles.sectionHeading}>
              Your Support
              <br />
              Creates Change
            </h2>
            <p className={styles.sectionDescription}>
              Every donation directly supports our work in legal aid, awareness,
              education, community development and advocacy. Together, we can
              build a society where everyone&rsquo;s rights are protected and every
              voice is heard.
            </p>
            <ul className={styles.supportList}>
              {supportPoints.map((point) => {
                const PointIcon = point.icon;
                return (
                  <li key={point.text} className={styles.supportItem}>
                    <span className={styles.supportIcon}>
                      <PointIcon
                        size={16}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    </span>
                    <span>{point.text}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <form
            className={styles.donateCard}
            onSubmit={onSubmit}
            aria-label="Donation form"
          >
            {/* Donation Purpose & Campaign Selector */}
            <div style={{ marginBottom: "20px" }}>
              <label
                htmlFor="cause-select"
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "var(--color-navy, #0a3a6b)",
                  marginBottom: "6px",
                }}
              >
                Select Donation Purpose or Event
              </label>
              <select
                id="cause-select"
                value={
                  selectedEventId
                    ? `EVENT:${selectedEventId}`
                    : selectedCause === "General Support & Human Rights Protection"
                    ? "GENERAL"
                    : selectedCause
                }
                onChange={handleCauseChange}
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  borderRadius: "8px",
                  border: "1px solid var(--color-border, #cbd5e1)",
                  background: "#ffffff",
                  fontSize: "14px",
                  color: "var(--color-navy, #0a3a6b)",
                  outline: "none",
                  fontWeight: 500,
                }}
              >
                <option value="GENERAL">General NGO Activities &amp; Human Rights Mission</option>
                {upcomingEvents.length > 0 && (
                  <optgroup label="Upcoming NGO Events (Direct Contribution)">
                    {upcomingEvents.map((ev) => (
                      <option key={ev.id} value={`EVENT:${ev.id}`}>
                        Event: {ev.title} ({ev.location})
                      </option>
                    ))}
                  </optgroup>
                )}
                <optgroup label="Key Focus Areas">
                  <option value="Legal Aid &amp; Constitutional Protection">
                    Free Legal Aid &amp; Constitutional Protection
                  </option>
                  <option value="Women Empowerment &amp; Crisis Support">
                    Women Empowerment &amp; Safety Programs
                  </option>
                  <option value="Child Education &amp; Rights">
                    Child Education &amp; Welfare
                  </option>
                  <option value="Emergency Relief &amp; Medical Camps">
                    Emergency Relief &amp; Medical Health Camps
                  </option>
                </optgroup>
              </select>

              {/* Event Information Card if specific event is selected */}
              {selectedEventDetails && (
                <div
                  style={{
                    background: "#f0fdf4",
                    border: "1px solid #bbf7d0",
                    borderRadius: "10px",
                    padding: "12px 16px",
                    marginTop: "12px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      color: "#166534",
                      fontWeight: 700,
                      fontSize: "13px",
                    }}
                  >
                    <CheckCircle2 size={16} /> Contributing towards: {selectedEventDetails.title}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "14px",
                      fontSize: "12px",
                      color: "#374151",
                      marginTop: "2px",
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                      <Calendar size={13} color="#059669" />
                      {formatEventDate(selectedEventDetails.start_at)}
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                      <MapPin size={13} color="#059669" />
                      {selectedEventDetails.address || selectedEventDetails.location}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Monthly AutoPay Toggle (Temporarily commented out)
            <div
              style={{
                display: "flex",
                background: "#f1f5f9",
                borderRadius: "10px",
                padding: "4px",
                marginBottom: "20px",
                gap: "4px",
              }}
            >
              <button
                type="button"
                onClick={() => setDonationFrequency("ONE_TIME")}
                style={{
                  flex: 1,
                  padding: "10px 14px",
                  borderRadius: "8px",
                  border: "none",
                  background: donationFrequency === "ONE_TIME" ? "#ffffff" : "transparent",
                  color: donationFrequency === "ONE_TIME" ? "var(--color-navy, #0a3a6b)" : "#64748b",
                  fontWeight: 700,
                  fontSize: "13.5px",
                  cursor: "pointer",
                  boxShadow: donationFrequency === "ONE_TIME" ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
                  transition: "all 0.2s ease",
                }}
              >
                One-Time Donation
              </button>
              <button
                type="button"
                onClick={() => setDonationFrequency("MONTHLY")}
                style={{
                  flex: 1,
                  padding: "10px 14px",
                  borderRadius: "8px",
                  border: "none",
                  background: donationFrequency === "MONTHLY" ? "#0a3a6b" : "transparent",
                  color: donationFrequency === "MONTHLY" ? "#ffffff" : "#64748b",
                  fontWeight: 700,
                  fontSize: "13.5px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  boxShadow: donationFrequency === "MONTHLY" ? "0 2px 8px rgba(10,58,107,0.2)" : "none",
                  transition: "all 0.2s ease",
                }}
              >
                <RefreshCw size={14} />
                Monthly AutoPay
                <span
                  style={{
                    fontSize: "10px",
                    background: donationFrequency === "MONTHLY" ? "#f59e0b" : "#e2e8f0",
                    color: donationFrequency === "MONTHLY" ? "#0f172a" : "#475569",
                    padding: "1px 6px",
                    borderRadius: "10px",
                    fontWeight: 800,
                  }}
                >
                  RECURRING
                </span>
              </button>
            </div>

            {donationFrequency === "MONTHLY" && (
              <div
                style={{
                  background: "#eff6ff",
                  border: "1px solid #bfdbfe",
                  borderRadius: "10px",
                  padding: "12px 14px",
                  marginBottom: "20px",
                  fontSize: "12.5px",
                  color: "#1e40af",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "10px",
                  lineHeight: 1.5,
                }}
              >
                <ShieldCheck size={18} color="#2563eb" style={{ flexShrink: 0, marginTop: "1px" }} />
                <span>
                  <strong>Hassle-Free Monthly Auto-Debit:</strong> Authenticate once via <strong>UPI AutoPay (GPay, PhonePe, Paytm)</strong> or <strong>Card</strong>. Your chosen contribution automatically processes once a month, keeping our human rights missions funded. Cancel anytime.
                </span>
              </div>
            )}
            */}

            <h3 className={styles.formHeading}>Choose an Amount</h3>
            <p className={styles.formSubheading}>
              Your contribution helps us continue our mission for human rights
              and social justice.
            </p>

            <div className={styles.amountGrid}>
              {amountOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={styles.amountCard}
                  data-selected={selectedAmount === option.value || undefined}
                  aria-pressed={selectedAmount === option.value}
                  onClick={() => selectAmount(option.value)}
                >
                  {option.popular ? (
                    <span className={styles.popularBadge}>Most Popular</span>
                  ) : null}
                  <span className={styles.amountValue}>{option.label}</span>
                  <span className={styles.amountDesc}>{option.description}</span>
                </button>
              ))}
            </div>

            <div className={styles.customRow}>
              <label className={styles.customField}>
                <span className={styles.customIcon}>
                  <HandCoins size={16} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className={styles.customBody}>
                  <span className={styles.customLabel}>Custom Amount</span>
                  <input
                    ref={customInputRef}
                    className={styles.customInput}
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter amount"
                    value={customValue}
                    onChange={onCustomChange}
                    aria-label="Custom amount in rupees"
                  />
                </span>
              </label>

              <div className={styles.quickAmounts}>
                {quickAmounts.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={styles.quickButton}
                    data-selected={selectedAmount === value || undefined}
                    aria-pressed={selectedAmount === value}
                    onClick={() => selectQuickAmount(value)}
                  >
                    {formatINR(value)}
                  </button>
                ))}
              </div>
            </div>

            {/* Donor Information */}
            <div style={{ marginTop: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
              <div className={styles.donorNamePhoneGrid}>
                <div style={{ minWidth: 0 }}>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--color-navy)", marginBottom: "4px" }}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    disabled={isAnonymous}
                    placeholder={isAnonymous ? "Anonymous Donor" : "Enter your full name"}
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    style={{
                      width: "100%",
                      minWidth: 0,
                      boxSizing: "border-box",
                      padding: "10px 14px",
                      border: "1px solid var(--color-border)",
                      borderRadius: "8px",
                      background: isAnonymous ? "#f1f5f9" : "var(--color-white)",
                      fontSize: "14px",
                      color: "var(--color-navy)",
                      outline: "none",
                    }}
                  />
                </div>

                <div style={{ minWidth: 0 }}>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--color-navy)", marginBottom: "4px" }}>
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit mobile"
                    value={donorPhone}
                    onChange={(e) => setDonorPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    style={{
                      width: "100%",
                      minWidth: 0,
                      boxSizing: "border-box",
                      padding: "10px 14px",
                      border: "1px solid var(--color-border)",
                      borderRadius: "8px",
                      background: "var(--color-white)",
                      fontSize: "14px",
                      color: "var(--color-navy)",
                      outline: "none",
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--color-navy)", marginBottom: "4px" }}>
                  Email Address (for Official Receipt)
                </label>
                <input
                  type="email"
                  placeholder="Enter email address"
                  value={donorEmail}
                  onChange={(e) => setDonorEmail(e.target.value)}
                  style={{
                    width: "100%",
                    minWidth: 0,
                    boxSizing: "border-box",
                    padding: "10px 14px",
                    border: "1px solid var(--color-border)",
                    borderRadius: "8px",
                    background: "var(--color-white)",
                    fontSize: "14px",
                    color: "var(--color-navy)",
                    outline: "none",
                  }}
                />
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "13px", color: "var(--color-text-secondary)" }}>
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  style={{ accentColor: "var(--color-gold)", width: "16px", height: "16px" }}
                />
                Keep my donation anonymous on public recognition lists
              </label>

              <label style={{ display: "flex", alignItems: "flex-start", gap: "10px", margin: "14px 0 6px", cursor: "pointer", fontSize: "13px", lineHeight: "1.5", color: "var(--color-navy)" }}>
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => {
                    setAgreeTerms(e.target.checked);
                    if (message?.type === "error") setMessage(null);
                  }}
                  style={{ marginTop: "3px", accentColor: "var(--color-gold)", width: "16px", height: "16px", flexShrink: 0 }}
                  required
                />
                <span>
                  I agree to the <Link href="/terms" target="_blank" style={{ color: "var(--color-gold)", fontWeight: 600, textDecoration: "underline" }}>Terms &amp; Conditions</Link> (including voluntary &amp; non-refundable donation terms). <span style={{ color: "#dc2626" }}>*</span>
                </span>
              </label>
            </div>

            <button
              type="submit"
              className={styles.donateButton}
              disabled={submitting}
              style={{
                cursor: submitting ? "not-allowed" : "pointer",
                opacity: submitting ? 0.8 : 1,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
              }}
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Connecting to Cashfree Gateway...
                </>
              ) : (
                <>
                  <Heart size={16} fill="currentColor" aria-hidden="true" />
                  {donationFrequency === "MONTHLY"
                    ? `Set Up Monthly AutoPay of ${selectedAmount ? formatINR(selectedAmount) : customValue ? `₹${customValue}` : ""} / Month`
                    : `Proceed to Donate ${selectedAmount ? formatINR(selectedAmount) : customValue ? `₹${customValue}` : ""}`}
                  <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
                </>
              )}
            </button>

            <p className={styles.policyNotice}>
              Please review our{" "}
              <Link href="/refund-and-cancellation-policy/" className={styles.policyNoticeLink}>
                Refund &amp; Cancellation Policy
              </Link>{" "}
              before completing your payment.
            </p>

            {message ? (
              <p
                className={styles.formMessage}
                data-type={message.type}
                role={message.type === "error" ? "alert" : "status"}
              >
                {message.text}
              </p>
            ) : null}

            <div className={styles.secureRow}>
              <span className={styles.secureText}>
                <Lock size={13} strokeWidth={2} aria-hidden="true" />
                Encrypted &amp; Authorized Cashfree Payment
              </span>
              <span className={styles.paymentMarks} aria-label="Accepted payment methods">
                {paymentMarks.map((mark) => (
                  <span key={mark} className={styles.paymentMark} data-mark={mark}>
                    {mark}
                  </span>
                ))}
              </span>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
