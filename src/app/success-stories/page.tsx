import { createOpenGraph, createTwitter } from "@/lib/seo";
import type { Metadata } from "next";
import SuccessStoriesHero from "@/components/success-stories/SuccessStoriesHero";
import SuccessStoriesGrid from "@/components/success-stories/SuccessStoriesGrid";
import WhatWeDoSection from "@/components/home/WhatWeDoSection";
import SuccessStoriesCTA from "@/components/success-stories/SuccessStoriesCTA";
import {
  fetchPublishedSuccessStories,
  resolveSuccessStoryImage,
} from "@/lib/backendApi";
import { successStories as fallbackStories, type SuccessStory } from "@/data/successStories";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const apiStories = await fetchPublishedSuccessStories();
  const featured =
    apiStories.find((s) => s.is_featured && s.photograph_url) ||
    apiStories.find((s) => s.photograph_url) ||
    apiStories[0];
  const img = featured
    ? resolveSuccessStoryImage(featured.photograph_url, featured.id)
    : "/images/story-1.png";
  const title = "Success Stories & Human Impact Case Studies | HRSJM";
  const desc =
    "Read real impact stories and case studies of citizens and families who secured justice and restored dignity through HRSJM legal and social support.";

  return {
    title,
    description: desc,
    keywords: [
      "HRSJM Success Stories",
      "Human Rights Impact Case Studies",
      "Legal Aid Success Stories India",
      "NGO Impact Reports India",
      "Citizen Rights Victories",
    ],
    alternates: {
      canonical: "/success-stories",
    },
    openGraph: createOpenGraph({
      title,
      description: desc,
      urlPath: "/success-stories",
      image: img,
      imageAlt: title,
    }),
    twitter: createTwitter({
      title,
      description: desc,
      image: img,
      card: "summary_large_image",
    }),
  };
}

export default async function SuccessStoriesPage() {
  const apiStories = await fetchPublishedSuccessStories();

  const stories: SuccessStory[] =
    apiStories.length > 0
      ? apiStories.map((item) => ({
          id: item.id,
          title: item.story_title,
          quote: item.short_testimonial,
          location: item.location || "India",
          image: resolveSuccessStoryImage(item.photograph_url, item.id),
          alt: item.is_anonymous
            ? `${item.story_title} — Anonymous Beneficiary`
            : `${item.story_title}${item.beneficiary_name ? ` — ${item.beneficiary_name}` : ""}`,
          beneficiaryName: item.is_anonymous
            ? "Anonymous Beneficiary"
            : item.beneficiary_name || undefined,
          isAnonymous: item.is_anonymous,
          isFeatured: item.is_featured,
          fullStory: item.full_story_content || undefined,
          problemFaced: item.problem_faced || undefined,
          hrsjmSupport: item.hrsjm_support || undefined,
          positiveChanges: item.positive_changes || undefined,
          publishedAt: item.published_at || item.created_at || undefined,
        }))
      : fallbackStories;

  return (
    <>
      <SuccessStoriesHero />
      <SuccessStoriesGrid stories={stories} />
      <WhatWeDoSection />
      <SuccessStoriesCTA />
    </>
  );
}
