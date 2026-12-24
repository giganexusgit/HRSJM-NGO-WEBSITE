import type { Metadata } from "next";
import PetitionDetailClient from "@/components/petitions/PetitionDetailClient";
import { fetchPetitionByIdOrSlug } from "@/lib/backendApi";
import { createOpenGraph, createTwitter } from "@/lib/seo";

export async function generateMetadata(context: {
  params: Promise<{ idOrSlug: string }>;
}): Promise<Metadata> {
  const { idOrSlug } = await context.params;
  const petition = await fetchPetitionByIdOrSlug(idOrSlug);
  const canonicalPath = `/petitions/${petition?.slug || idOrSlug}`;

  if (!petition) {
    const title = "Petition Dossier | HRSJM";
    const desc = "View official petition details, submitted letters, and department replies from HRSJM.";
    return {
      title,
      description: desc,
      alternates: { canonical: canonicalPath },
      openGraph: createOpenGraph({
        title,
        description: desc,
        urlPath: canonicalPath,
        image: "/images/petitions/petitions-hero-1.jpg",
        imageAlt: title,
      }),
      twitter: createTwitter({
        title,
        description: desc,
        image: "/images/petitions/petitions-hero-1.jpg",
        card: "summary_large_image",
      }),
    };
  }

  const ogTitle = petition.title;
  const desc = (petition.description || petition.title).slice(0, 155);
  const rawImg = petition.featured_image_url?.trim();
  const img = rawImg
    ? rawImg.startsWith("/uploads/petitions/")
      ? `/api/petitions/media?path=${encodeURIComponent(rawImg)}`
      : rawImg
    : "/images/petitions/petitions-hero-1.jpg";

  return {
    title: `${ogTitle} | HRSJM Petitions`,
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

export default async function PetitionDetailPage(context: {
  params: Promise<{ idOrSlug: string }>;
}) {
  const { idOrSlug } = await context.params;
  return <PetitionDetailClient idOrSlug={idOrSlug} />;
}
