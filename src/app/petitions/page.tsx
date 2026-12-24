import type { Metadata } from "next";
import PetitionsListingClient from "@/components/petitions/PetitionsListingClient";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...createPageMetadata({
    title: "Petitions & Public Campaigns | HRSJM",
    description:
      "Official complaints, representations, and petitions launched by HRSJM on behalf of communities across India.",
    urlPath: "/petitions",
    image: "/images/petitions/petitions-hero-1.jpg",
    imageAlt: "HRSJM Petitions & Public Campaigns",
    type: "website",
  }),
};

export default function PetitionsPage() {
  return <PetitionsListingClient />;
}
