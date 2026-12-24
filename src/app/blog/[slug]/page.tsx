import type { Metadata } from "next";
import { notFound } from "next/navigation";
import NewsArticleDetailView from "@/components/news/NewsArticleDetailView";
import type { NewsArticleDetail, NewsSectionItem } from "@/data/newsDetailData";
import {
  fetchBlogs,
  fetchBlogByIdOrSlug,
  formatNewsDate,
  resolveNewsThumbnail,
  type BackendBlog,
} from "@/lib/backendApi";
import { createOpenGraph, createTwitter } from "@/lib/seo";

export const dynamicParams = true;
export const revalidate = 60;

function mapBackendBlogToDetail(
  item: BackendBlog,
  relatedItems: BackendBlog[] = []
): NewsArticleDetail {
  const content = item.content || item.excerpt || "";
  const rawParagraphs = content
    .split(/\n\n+|\r\n\r\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const paragraphs =
    rawParagraphs.length > 0 ? rawParagraphs : [item.excerpt || "No full content provided."];

  const sections: NewsSectionItem[] = [
    {
      id: "overview",
      tocTitle: "Overview & Insights",
      heading: "Overview & Key Insights",
      paragraphs: paragraphs.slice(0, 3),
    },
  ];

  if (paragraphs.length > 3) {
    sections.push({
      id: "details",
      tocTitle: "In-Depth Analysis",
      heading: "Detailed Discussion",
      paragraphs: paragraphs.slice(3),
    });
  }

  const relatedArticles = relatedItems
    .filter((r) => r.id !== item.id && r.slug !== item.slug)
    .slice(0, 3)
    .map((r) => ({
      slug: r.slug || r.id,
      category: r.category || "Blog",
      title: r.title,
      date: formatNewsDate(r.published_at || r.created_at),
      readTime: `${Math.max(1, Math.ceil((r.content?.split(/\s+/).length || 100) / 200))} min read`,
      image: resolveNewsThumbnail(r.thumbnail_url, r.category, r.id, "blog"),
    }));

  const thumbnail = resolveNewsThumbnail(item.thumbnail_url, item.category, item.id, "blog");
  const wordCount = content.split(/\s+/).length || 120;

  return {
    slug: item.slug || item.id,
    category: item.category || "Blog",
    categorySlug: (item.category || "blog").toLowerCase().replace(/[^a-z0-9]/g, "-"),
    title: item.title,
    subtitle: item.excerpt || paragraphs[0] || "",
    date: formatNewsDate(item.published_at || item.created_at),
    readTime: `${Math.max(1, Math.ceil(wordCount / 200))} min read`,
    bannerImage: thumbnail,
    cardImage: thumbnail,
    summaryCallout: item.excerpt || item.title,
    sections,
    cta: {
      heading: "Support Our Human Rights Work",
      description:
        "Join our mission to defend constitutional protections, provide free legal aid, and empower underprivileged communities across India.",
      buttonText: "Make a Donation",
      buttonHref: "/donation",
    },
    sidebarQuotePoster: {
      image: thumbnail,
    },
    relatedArticles,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const blog = await fetchBlogByIdOrSlug(slug);
  if (!blog || blog.status !== "PUBLISHED") {
    return {
      title: "Blog Not Found | HRSJM",
      alternates: { canonical: `/blog/${slug}` },
    };
  }
  const ogTitle = (blog.seo_title || blog.title).trim();
  const desc = (blog.seo_description || blog.excerpt || blog.content || blog.title).slice(0, 155);
  const canonicalPath = `/blog/${blog.slug || slug}`;
  const img = resolveNewsThumbnail(blog.thumbnail_url, blog.category, blog.id, "blog");
  return {
    title: `${ogTitle} | HRSJM Blog`,
    description: desc,
    alternates: { canonical: canonicalPath },
    openGraph: createOpenGraph({
      title: ogTitle,
      description: desc,
      urlPath: canonicalPath,
      image: img,
      imageAlt: ogTitle,
      type: "article",
    }),
    twitter: createTwitter({
      title: ogTitle,
      description: desc,
      image: img,
      card: "summary_large_image",
    }),
  };
}

export default async function BlogDetailRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [blog, allBlogs] = await Promise.all([
    fetchBlogByIdOrSlug(slug),
    fetchBlogs({ status: "PUBLISHED", limit: 10 }),
  ]);

  if (!blog) {
    notFound();
  }

  const detail = mapBackendBlogToDetail(blog, allBlogs.items);
  return <NewsArticleDetailView data={detail} />;
}
