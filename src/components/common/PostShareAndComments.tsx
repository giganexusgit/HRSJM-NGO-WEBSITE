"use client";

import { useEffect, useState, type FormEvent } from "react";
import { MessageSquare, Send } from "lucide-react";
import SharePostBar from "./SharePostBar";
import styles from "./PostShareAndComments.module.css";

export type PostModuleType =
  | "EVENT"
  | "NEWS_BLOG"
  | "KNOW_YOUR_RIGHTS"
  | "WHAT_HRSJM_DOES";

interface ApprovedComment {
  id: string;
  visitor_name: string;
  content: string;
  created_at: string;
}

interface PostShareAndCommentsProps {
  moduleType: PostModuleType;
  postId: string;
  postTitle: string;
  postDescription?: string;
  canonicalPath?: string;
}

export default function PostShareAndComments({
  moduleType,
  postId,
  postTitle,
  postDescription = "",
  canonicalPath = "",
}: PostShareAndCommentsProps) {
  const [shareUrl, setShareUrl] = useState<string>(() => {
    const base = process.env.NEXT_PUBLIC_SITE_URL || "https://hrsjm.org";
    if (!canonicalPath) return base;
    return `${base}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;
  });
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [copied, setCopied] = useState(false);

  const [commentsEnabled, setCommentsEnabled] = useState(false);
  const [comments, setComments] = useState<ApprovedComment[]>([]);
  const [visitorName, setVisitorName] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [commentText, setCommentText] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setShareUrl(window.location.href);
      setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
    }
  }, []);

  useEffect(() => {
    if (!postId) return;
    let active = true;
    fetch(
      `/api/comments/post?module=${encodeURIComponent(moduleType)}&post_id=${encodeURIComponent(postId)}`,
      { cache: "no-store" }
    )
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setCommentsEnabled(Boolean(data?.comments_enabled));
        setComments(Array.isArray(data?.comments) ? data.comments : []);
      })
      .catch(() => {
        if (!active) return;
        setCommentsEnabled(false);
      });

    return () => {
      active = false;
    };
  }, [moduleType, postId]);

  const cleanDesc = (postDescription || "").trim().slice(0, 140);
  const shareText = cleanDesc ? `${postTitle} — ${cleanDesc}` : postTitle;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);
  const encodedWa = encodeURIComponent(`${shareText}\n\n${shareUrl}`);

  const handleCopyLink = async () => {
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
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: postTitle,
          text: shareText,
          url: shareUrl,
        });
      } catch {
        // User cancelled share sheet
      }
    }
  };

  const handleCommentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitSuccess(null);
    setSubmitError(null);

    if (visitorName.trim().length < 2) {
      setSubmitError("Please enter your name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(visitorEmail.trim())) {
      setSubmitError("Please enter a valid email address.");
      return;
    }
    if (commentText.trim().length < 3) {
      setSubmitError("Please write a comment (at least 3 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          module_type: moduleType,
          post_id: postId,
          post_title: postTitle,
          visitor_name: visitorName.trim(),
          visitor_email: visitorEmail.trim(),
          content: commentText.trim(),
          website: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok || data?.success === false) {
        setSubmitError(data?.error || "Unable to submit comment. Please try again.");
        return;
      }

      setVisitorName("");
      setVisitorEmail("");
      setCommentText("");
      setSubmitSuccess(
        data?.message ||
          "Thank you! Your comment has been submitted and will appear once approved by an admin."
      );
    } catch {
      setSubmitError("Network error while submitting your comment. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      {/* Share This Post */}
      <SharePostBar
        postTitle={postTitle}
        postDescription={postDescription}
        canonicalPath={canonicalPath}
      />

      {/* Comments Section (Shown only when enabled for this post) */}
      {commentsEnabled && (
        <section className={styles.commentsSection} aria-labelledby="post-comments-heading">
          <h3 id="post-comments-heading" className={styles.commentsHeading}>
            <MessageSquare size={17} aria-hidden="true" />
            <span>Comments</span>
            <span className={styles.commentCount}>{comments.length}</span>
          </h3>

          <form onSubmit={handleCommentSubmit} className={styles.commentForm} noValidate>
            <div className={styles.honeypot} aria-hidden="true">
              <label htmlFor={`hp-${postId}`}>Website</label>
              <input
                id={`hp-${postId}`}
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className={styles.formRow}>
              <div className={styles.fieldGroup}>
                <label htmlFor={`c-name-${postId}`} className={styles.fieldLabel}>
                  Your Name *
                </label>
                <input
                  id={`c-name-${postId}`}
                  type="text"
                  className={styles.input}
                  placeholder="Enter your name"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  maxLength={120}
                  required
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor={`c-email-${postId}`} className={styles.fieldLabel}>
                  Email Address * (kept private)
                </label>
                <input
                  id={`c-email-${postId}`}
                  type="email"
                  className={styles.input}
                  placeholder="you@example.com"
                  value={visitorEmail}
                  onChange={(e) => setVisitorEmail(e.target.value)}
                  maxLength={180}
                  required
                />
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor={`c-body-${postId}`} className={styles.fieldLabel}>
                Comment *
              </label>
              <textarea
                id={`c-body-${postId}`}
                rows={3}
                className={styles.textarea}
                placeholder="Write your thoughts or questions..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                maxLength={2000}
                required
              />
            </div>

            {submitSuccess && (
              <div className={styles.alertSuccess} role="status">
                {submitSuccess}
              </div>
            )}
            {submitError && (
              <div className={styles.alertError} role="alert">
                {submitError}
              </div>
            )}

            <button type="submit" className={styles.submitBtn} disabled={submitting}>
              <Send size={14} aria-hidden="true" />
              <span>{submitting ? "Submitting..." : "Submit Comment"}</span>
            </button>
          </form>

          {comments.length > 0 ? (
            <div className={styles.commentsList}>
              {comments.map((c) => (
                <article key={c.id} className={styles.commentItem}>
                  <div className={styles.commentMeta}>
                    <span className={styles.commentAuthor}>{c.visitor_name}</span>
                    <time className={styles.commentDate} dateTime={c.created_at}>
                      {new Date(c.created_at).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </time>
                  </div>
                  <p className={styles.commentBody}>{c.content}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className={styles.emptyComments}>
              No comments yet. Be the first to share your thoughts!
            </p>
          )}
        </section>
      )}
    </div>
  );
}
