"use client";

import { useEffect, useMemo, useState } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import ArticleCard from "./ArticleCard";
import { formatNewsDate, resolveNewsThumbnail, type BackendBlog } from "@/lib/backendApi";
import type { Article } from "@/data/articles";
import styles from "./news.module.css";

function mapBlogToArticle(item: BackendBlog): Article {
  return {
    slug: item.slug || item.id,
    href: `/blog/${item.slug || item.id}`,
    image: resolveNewsThumbnail(item.thumbnail_url, item.category, item.id, "blog"),
    alt: item.title,
    category: item.category || "Blog",
    title: item.title,
    description: item.excerpt || item.content?.slice(0, 140) || "",
    date: formatNewsDate(item.published_at || item.created_at),
    readTime: `${Math.max(1, Math.ceil((item.content?.split(/\s+/).length || 100) / 200))} min read`,
    author: item.author || "HRSJM Team",
  };
}

export default function BlogsSection({
  initialBlogs,
}: {
  initialBlogs?: BackendBlog[];
}) {
  const sectionRef = useScrollReveal(styles);
  const [blogs, setBlogs] = useState<Article[]>(() =>
    initialBlogs && initialBlogs.length > 0 ? initialBlogs.map(mapBlogToArticle) : []
  );
  const [activeCategory, setActiveCategory] = useState<string>("All");

  useEffect(() => {
    let isMounted = true;
    async function loadBlogs() {
      try {
        const res = await fetch("/api/blogs?status=PUBLISHED&limit=20", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data.success && Array.isArray(data.items)) {
          if (isMounted) setBlogs(data.items.map(mapBlogToArticle));
        }
      } catch (err) {
        console.warn("Could not load blogs:", err);
      }
    }
    loadBlogs();
    return () => {
      isMounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(blogs.map((b) => b.category).filter(Boolean))
    );
    return ["All", ...unique];
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    if (activeCategory === "All") return blogs;
    return blogs.filter((b) => b.category === activeCategory);
  }, [blogs, activeCategory]);

  return (
    <section
      ref={sectionRef}
      id="blogs-section"
      className={styles.latest}
      style={{ borderBottom: "1px solid rgba(11, 31, 58, 0.08)" }}
      aria-labelledby="blogs-heading"
    >
      <div className={styles.sectionInner}>
        <div
          className={styles.latestHeader}
          data-reveal
          style={{ flexWrap: "wrap", gap: "16px", marginBottom: "24px" }}
        >
          <div>
            <p className={styles.sectionEyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              Editorial &amp; Legal Insights
            </p>
            <h2 id="blogs-heading" className={styles.sectionTitle}>
              Blogs
            </h2>
          </div>

          {categories.length > 1 && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                alignItems: "center",
              }}
              role="tablist"
              aria-label="Filter blogs by category"
            >
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(cat)}
                    style={{
                      padding: "7px 14px",
                      borderRadius: "999px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      border: isActive
                        ? "1px solid #0B1F3A"
                        : "1px solid rgba(11, 31, 58, 0.14)",
                      backgroundColor: isActive ? "#0B1F3A" : "#FFFFFF",
                      color: isActive ? "#F2C94C" : "#334155",
                      cursor: "pointer",
                      transition: "all 0.18s ease",
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {filteredBlogs.length > 0 ? (
          <div className={styles.articleGrid}>
            {filteredBlogs.map((blog, index) => (
              <ArticleCard
                key={`${blog.slug || blog.title}-${index}`}
                article={blog}
                index={index}
              />
            ))}
          </div>
        ) : (
          <div
            style={{
              textAlign: "center",
              padding: "40px 24px",
              background: "rgba(0,0,0,0.02)",
              borderRadius: "12px",
              margin: "16px 0",
            }}
          >
            <p style={{ color: "var(--color-navy-muted, #556987)", fontSize: "1.05rem" }}>
              No published blogs available in this category.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
