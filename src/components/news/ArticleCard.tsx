"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { Article } from "@/data/articles";
import { revealStagger } from "@/hooks/useScrollReveal";
import styles from "./news.module.css";

const FALLBACK_ARTICLE_IMAGE = "/images/news-featured-supreme-court.png";

/* Editorial article card shared by the Blogs grid, Latest News grid, the All Articles
   page and the category listings. */
export default function ArticleCard({
  article,
  index = 0,
}: {
  article: Article;
  index?: number;
}) {
  const { image, imagePosition, alt, category, title, description, date, readTime } = article;
  const href = article.href ?? (article.slug ? `/articles/${article.slug}` : undefined);
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedSrc = !imgFailed && image ? image : FALLBACK_ARTICLE_IMAGE;

  const media = (
    <Image
      src={resolvedSrc}
      alt={alt}
      fill
      sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 340px"
      unoptimized={resolvedSrc.startsWith("data:") || resolvedSrc.startsWith("http") || resolvedSrc.startsWith("/api/")}
      onError={() => setImgFailed(true)}
      style={{
        objectFit: "cover",
        ...(imagePosition ? { objectPosition: imagePosition } : {}),
      }}
    />
  );

  return (
    <article className={styles.articleCard} data-reveal-item style={revealStagger(index)}>
      {href ? (
        <Link href={href} className={styles.articleMedia} tabIndex={-1} aria-hidden="true">
          {media}
        </Link>
      ) : (
        <div className={styles.articleMedia}>{media}</div>
      )}

      <div className={styles.articleBody}>
        <p className={styles.articleCategory}>{category}</p>
        <h3 className={styles.articleTitle}>
          {href ? <Link href={href}>{title}</Link> : title}
        </h3>
        <p className={styles.articleDesc}>{description}</p>
        <div className={styles.articleFooter}>
          <span className={styles.articleMeta}>
            {date}{readTime ? ` • ${readTime}` : ""}
          </span>
          {href ? (
            <Link
              href={href}
              className={styles.articleArrow}
              aria-label={`Read article: ${title}`}
            >
              <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
            </Link>
          ) : (
            <span className={styles.articleArrow} aria-hidden="true">
              <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
