import { Suspense } from "react";
import { createOpenGraph, createTwitter } from "@/lib/seo";
import type { Metadata } from "next";
import NewsHero from "@/components/news/NewsHero";
import BlogsSection from "@/components/news/BlogsSection";
import FeaturedNews from "@/components/news/FeaturedNews";
import LatestNews from "@/components/news/LatestNews";
import KnowledgeBanner from "@/components/news/KnowledgeBanner";
import CommunityVoices from "@/components/news/CommunityVoices";
import NewsCTA from "@/components/news/NewsCTA";
import { fetchBlogs, fetchNews } from "@/lib/backendApi";

export const metadata: Metadata = {
  title: "Human Rights News & Legal Blog | HRSJM India",
  description:
    "Latest human rights news, legal updates, grassroots campaign reports, and constitutional justice articles from HRSJM leaders across India.",
  keywords: [
    "Human Rights News India",
    "HRSJM Blog",
    "Social Justice News India",
    "Legal Rights Articles",
    "Human Rights Violations News",
    "NGO Ground Reports India",
  ],
  alternates: {
    canonical: "/blog",
  },
  openGraph: createOpenGraph({
    title: "Human Rights News & Legal Blog | HRSJM India",
    description:
      "Latest human rights news, legal updates, grassroots campaign reports, and constitutional justice articles from HRSJM leaders across India.",
    urlPath: "/blog",
    image: "/home-hero-bg.png",
    imageAlt: "Human Rights News & Legal Blog | HRSJM India",
  }),
  twitter: createTwitter({
    title: "Human Rights News & Legal Blog | HRSJM India",
    description:
      "Latest human rights news, legal updates, grassroots campaign reports, and constitutional justice articles from HRSJM leaders across India.",
    image: "/home-hero-bg.png",
  }),
};

export const revalidate = 60;

function BlogContentSkeleton() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-72 rounded-xl bg-[#0B2F52]/10" />
        <div className="h-72 rounded-xl bg-[#0B2F52]/10" />
        <div className="h-72 rounded-xl bg-[#0B2F52]/10" />
      </div>
      <div className="h-64 rounded-2xl bg-[#0B2F52]/10" />
    </section>
  );
}

async function BlogDynamicContent() {
  const [blogsData, newsData] = await Promise.all([
    fetchBlogs({ status: "PUBLISHED", limit: 20 }),
    fetchNews({ status: "PUBLISHED", limit: 20 }),
  ]);
  const featured = newsData.items.length > 0 ? newsData.items[0] : null;
  const latest = newsData.items.length > 1 ? newsData.items.slice(1) : [];

  return (
    <>
      <BlogsSection initialBlogs={blogsData.items} />
      <FeaturedNews initialArticle={featured} />
      <LatestNews initialArticles={latest} />
    </>
  );
}

export default function BlogPage() {
  return (
    <>
      <NewsHero />
      <Suspense fallback={<BlogContentSkeleton />}>
        <BlogDynamicContent />
      </Suspense>
      <KnowledgeBanner />
      <CommunityVoices />
      <NewsCTA />
    </>
  );
}
