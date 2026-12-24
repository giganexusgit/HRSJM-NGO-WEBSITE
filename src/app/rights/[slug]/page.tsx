import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createOpenGraph, createTwitter } from "@/lib/seo";
import { rightsDetailData } from "@/data/rightsDetailData";
import RightsDetailView from "@/components/rights/detail/RightsDetailView";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return Object.keys(rightsDetailData).map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = rightsDetailData[slug];

  if (!data) {
    return {
      title: "Category Not Found",
      alternates: {
        canonical: `/rights/${slug}`,
      },
    };
  }

  const desc = data.heroSubtitle ? data.heroSubtitle.slice(0, 155) : "Know your rights with HRSJM.";
  const title = `${data.title} | Know Your Rights`;
  const canonicalPath = `/rights/${slug}`;

  return {
    title,
    description: desc,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: createOpenGraph({
      title: `${data.title} | Human Rights and Social Justice Mission`,
      description: desc,
      urlPath: canonicalPath,
      image: data.heroImage,
      imageAlt: data.title,
      type: "article",
    }),
    twitter: createTwitter({
      title: `${data.title} | Human Rights and Social Justice Mission`,
      description: desc,
      image: data.heroImage,
      card: "summary_large_image",
    }),
  };
}

export default async function RightsDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const data = rightsDetailData[slug];

  if (!data) {
    notFound();
  }

  return <RightsDetailView data={data} />;
}
