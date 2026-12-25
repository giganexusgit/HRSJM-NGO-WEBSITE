import { createOpenGraph, createTwitter } from "@/lib/seo";
import type { Metadata } from "next";
import DeleteAccountPage from "@/components/delete-account/DeleteAccountPage";

export const metadata: Metadata = {
  title: "Delete Account & Data | HRSJM Official Website",
  description:
    "Request permanent deletion of your HRSJM (Human Rights And Social Justice Mission) account and personal data.",
  alternates: {
    canonical: "/delete-account",
  },
  openGraph: createOpenGraph({
    title: "Delete Account & Data | HRSJM Official Website",
    description:
      "Request permanent deletion of your HRSJM account and personal data.",
    urlPath: "/delete-account",
    image: "/home-hero-bg.png",
    imageAlt: "Delete Account | HRSJM Official Website",
  }),
  twitter: createTwitter({
    title: "Delete Account & Data | HRSJM Official Website",
    description:
      "Request permanent deletion of your HRSJM account and personal data.",
    image: "/home-hero-bg.png",
  }),
};

export default function DeleteAccountRoute() {
  return <DeleteAccountPage />;
}
