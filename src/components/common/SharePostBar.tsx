"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import Icon from "@/components/ui/Icon";
import styles from "./SharePostBar.module.css";

interface SharePostBarProps {
  postTitle: string;
  postDescription?: string;
  canonicalPath?: string;
}

export default function SharePostBar({
  postTitle,
  postDescription = "",
  canonicalPath = "",
}: SharePostBarProps) {
  const [shareUrl, setShareUrl] = useState<string>(() => {
    const base = process.env.NEXT_PUBLIC_SITE_URL || "https://hrsjm.org";
    if (!canonicalPath) return base;
    return `${base}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;
  });
  const [copyFeedback, setCopyFeedback] = useState<"copied" | "instagram" | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setShareUrl(window.location.href);
    }
  }, []);

  const cleanDesc = (postDescription || "").trim().slice(0, 140);
  const shareText = cleanDesc ? `${postTitle} — ${cleanDesc}` : postTitle;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);

  const copyToClipboard = async (mode: "copied" | "instagram") => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const ta = document.createElement("textarea");
        ta.value = shareUrl;
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopyFeedback(mode);
      setTimeout(() => setCopyFeedback(null), 3500);
    } catch {
      setCopyFeedback(null);
    }
  };

  return (
    <section className={styles.shareCard} aria-label="Share this post">
      <div className={styles.shareHeader}>
        <h3 className={styles.shareTitle}>
          <Share2 size={16} aria-hidden="true" />
          <span>Share this post:</span>
        </h3>
        <p className={styles.shareSubtitle}>
          Help spread awareness by sharing with your network
        </p>
      </div>

      <div className={styles.shareButtons}>
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.shareBtn} ${styles.btnFacebook}`}
        >
          <Icon name="facebook" width={15} height={15} />
          <span>Facebook</span>
        </a>

        <a
          href={`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.shareBtn} ${styles.btnX}`}
        >
          <Icon name="x" width={14} height={14} />
          <span>X (Twitter)</span>
        </a>

        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.shareBtn} ${styles.btnLinkedin}`}
        >
          <Icon name="linkedin" width={15} height={15} />
          <span>LinkedIn</span>
        </a>

        <button
          type="button"
          onClick={() => copyToClipboard("instagram")}
          className={`${styles.shareBtn} ${styles.btnInstagram}`}
        >
          <Icon name="instagram" width={15} height={15} />
          <span>Instagram</span>
        </button>

        <button
          type="button"
          onClick={() => copyToClipboard("copied")}
          className={`${styles.shareBtn} ${styles.btnCopy}`}
        >
          {copyFeedback === "copied" ? (
            <Check size={14} aria-hidden="true" />
          ) : (
            <Copy size={14} aria-hidden="true" />
          )}
          <span>{copyFeedback === "copied" ? "Link copied" : "Copy Link"}</span>
        </button>
      </div>

      {copyFeedback === "copied" && (
        <p className={styles.feedbackText} role="status">
          Link copied to clipboard.
        </p>
      )}
      {copyFeedback === "instagram" && (
        <p className={styles.feedbackText} role="status">
          Link copied! Open Instagram and paste the link into your post, story, or bio.
        </p>
      )}
    </section>
  );
}
