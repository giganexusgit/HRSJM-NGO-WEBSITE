"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Icon from "@/components/ui/Icon";
import { successStories as fallbackStories, type SuccessStory } from "@/data/successStories";
import { useScrollReveal, revealDelay, revealStagger } from "@/hooks/useScrollReveal";
import styles from "./successStories.module.css";

interface SuccessStoriesGridProps {
  stories?: SuccessStory[];
}

function hasDetailedStory(story: SuccessStory): boolean {
  return Boolean(
    story.fullStory?.trim() ||
      story.problemFaced?.trim() ||
      story.hrsjmSupport?.trim() ||
      story.positiveChanges?.trim()
  );
}

function formatRichParagraphs(raw?: string): string[] {
  if (!raw) return [];
  const plain = raw
    .replace(/<\/(p|div|li|h[1-6]|br)\s*>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

  return plain
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export default function SuccessStoriesGrid({ stories }: SuccessStoriesGridProps) {
  const sectionRef = useScrollReveal(styles);
  const items = stories && stories.length > 0 ? stories : fallbackStories;
  const [selectedStory, setSelectedStory] = useState<SuccessStory | null>(null);

  useEffect(() => {
    if (!selectedStory) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedStory(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedStory]);

  return (
    <section
      ref={sectionRef}
      className={styles.stories}
      aria-labelledby="success-stories-grid-heading"
    >
      <div className={styles.storiesInner}>
        <div className={styles.storiesIntro}>
          <p className={styles.storiesEyebrow} data-reveal>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            Success Stories
          </p>
          <h2
            id="success-stories-grid-heading"
            className={styles.storiesHeading}
            data-reveal
            style={revealDelay(1)}
          >
            People We Have Supported
          </h2>
          <p className={styles.storiesDescription} data-reveal style={revealDelay(2)}>
            Every case is a person whose life can be changed. Here are the
            stories of individuals and communities who received support
            through HRSJM.
          </p>
        </div>

        <ul className={styles.grid} aria-label="Success stories">
          {items.map((story, index) => {
            const detailed = hasDetailedStory(story);
            return (
              <li
                key={story.id || story.title}
                className={styles.card}
                data-reveal-item
                style={revealStagger(index)}
              >
                <article
                  className={styles.cardInner}
                  onClick={detailed ? () => setSelectedStory(story) : undefined}
                  style={detailed ? { cursor: "pointer" } : undefined}
                >
                  <span className={styles.cardImageWrap}>
                    <Image
                      src={story.image}
                      alt={story.alt}
                      fill
                      unoptimized={story.image.startsWith("/api/")}
                      sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 440px"
                      className={styles.cardImage}
                    />
                    {story.isFeatured && (
                      <span className={styles.featuredBadge}>Featured Story</span>
                    )}
                  </span>
                  <span className={styles.cardBody}>
                    <h3 className={styles.cardTitle}>{story.title}</h3>
                    <p className={styles.cardQuote}>&ldquo;{story.quote}&rdquo;</p>
                    <div className={styles.cardFooterRow}>
                      <p className={styles.cardLocation}>
                        <Icon
                          name="location"
                          width={12}
                          height={12}
                          className={styles.locationIcon}
                        />
                        {story.location}
                      </p>
                      {detailed && (
                        <button
                          type="button"
                          className={styles.readMoreBtn}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedStory(story);
                          }}
                        >
                          Read More →
                        </button>
                      )}
                    </div>
                  </span>
                </article>
              </li>
            );
          })}
        </ul>
      </div>

      {selectedStory && (
        <div
          className={styles.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-modal-title"
          onClick={() => setSelectedStory(null)}
        >
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={styles.modalCloseBtn}
              aria-label="Close story details"
              onClick={() => setSelectedStory(null)}
            >
              ✕
            </button>

            <div className={styles.modalImageWrap}>
              <Image
                src={selectedStory.image}
                alt={selectedStory.alt}
                fill
                unoptimized={selectedStory.image.startsWith("/api/")}
                sizes="(max-width: 768px) 94vw, 680px"
                className={styles.modalImage}
              />
            </div>

            <div className={styles.modalBody}>
              <div className={styles.modalMetaRow}>
                {selectedStory.beneficiaryName && (
                  <span className={styles.modalMetaBadge}>
                    {selectedStory.beneficiaryName}
                  </span>
                )}
                {selectedStory.location && (
                  <span className={styles.modalMetaText}>
                    {selectedStory.location}
                  </span>
                )}
                {selectedStory.publishedAt && (
                  <span className={styles.modalMetaText}>
                    {new Date(selectedStory.publishedAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                )}
              </div>

              <h3 id="story-modal-title" className={styles.modalTitle}>
                {selectedStory.title}
              </h3>

              <blockquote className={styles.modalQuote}>
                &ldquo;{selectedStory.quote}&rdquo;
              </blockquote>

              {selectedStory.fullStory && (
                <div className={styles.modalSection}>
                  <h4 className={styles.modalSectionTitle}>Full Story</h4>
                  {formatRichParagraphs(selectedStory.fullStory).map((p, idx) => (
                    <p key={idx} className={styles.modalParagraph}>
                      {p}
                    </p>
                  ))}
                </div>
              )}

              {selectedStory.problemFaced && (
                <div className={styles.modalSection}>
                  <h4 className={styles.modalSectionTitle}>Challenge Faced</h4>
                  {formatRichParagraphs(selectedStory.problemFaced).map((p, idx) => (
                    <p key={idx} className={styles.modalParagraph}>
                      {p}
                    </p>
                  ))}
                </div>
              )}

              {selectedStory.hrsjmSupport && (
                <div className={styles.modalSection}>
                  <h4 className={styles.modalSectionTitle}>How HRSJM Supported</h4>
                  {formatRichParagraphs(selectedStory.hrsjmSupport).map((p, idx) => (
                    <p key={idx} className={styles.modalParagraph}>
                      {p}
                    </p>
                  ))}
                </div>
              )}

              {selectedStory.positiveChanges && (
                <div className={styles.modalSection}>
                  <h4 className={styles.modalSectionTitle}>Positive Impact</h4>
                  {formatRichParagraphs(selectedStory.positiveChanges).map((p, idx) => (
                    <p key={idx} className={styles.modalParagraph}>
                      {p}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
