import type { Metadata } from "next";
import PetitionDetailClient from "@/components/petitions/PetitionDetailClient";

export async function generateMetadata(context: {
  params: Promise<{ idOrSlug: string }>;
}): Promise<Metadata> {
  const { idOrSlug } = await context.params;
  return {
    title: "Petition Dossier - Human Rights & Social Justice Mission",
    description:
      "View official petition details, submitted letters, and department replies from HRSJM.",
    alternates: {
      canonical: `/petitions/${idOrSlug}`,
    },
  };
}

export default async function PetitionDetailPage(context: {
  params: Promise<{ idOrSlug: string }>;
}) {
  const { idOrSlug } = await context.params;
  return <PetitionDetailClient idOrSlug={idOrSlug} />;
}
