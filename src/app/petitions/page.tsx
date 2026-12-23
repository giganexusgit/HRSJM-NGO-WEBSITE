import type { Metadata } from "next";
import PetitionsListingClient from "@/components/petitions/PetitionsListingClient";

export const metadata: Metadata = {
  title: "Petitions & Public Campaigns - Human Rights & Social Justice Mission",
  description:
    "Official complaints, representations, and petitions launched by HRSJM on behalf of communities across India.",
  alternates: {
    canonical: "/petitions",
  },
  openGraph: {
    title: "Petitions & Public Campaigns | HRSJM",
    description:
      "Browse official complaints, representations, and petitions launched by Human Rights & Social Justice Mission.",
    url: "https://hrsjm.org/petitions",
  },
};

export default function PetitionsPage() {
  return <PetitionsListingClient />;
}
