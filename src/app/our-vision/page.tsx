import { createOpenGraph, createTwitter } from "@/lib/seo";
import type { Metadata } from "next";
import OurVisionPage from "@/components/our-vision/OurVisionPage";

export const metadata: Metadata = {
  title: "Our Vision - Peace, Equality & Human Dignity | HRSJM",
  description:
    "HRSJM envisions transforming discrimination into equality, conflict into harmony, and protecting fundamental constitutional dignity for every citizen.",
  keywords: [
    "HRSJM Vision",
    "Human Rights Vision India",
    "Social Justice Mission Philosophy",
    "Equality and Peace NGO",
    "Human Dignity Movement",
  ],
  alternates: {
    canonical: "/our-vision",
  },
  openGraph: createOpenGraph({
    title: "Our Vision - Peace, Equality & Human Dignity | HRSJM",
    description: "HRSJM envisions transforming discrimination into equality, conflict into harmony, and protecting fundamental constitutional dignity for every citizen.",
    urlPath: "/our-vision",
    image: "/home-hero-bg.png",
    imageAlt: "Our Vision - Peace, Equality & Human Dignity | HRSJM",
  }),
  twitter: createTwitter({
    title: "Our Vision - Peace, Equality & Human Dignity | HRSJM",
    description: "HRSJM envisions transforming discrimination into equality, conflict into harmony, and protecting fundamental constitutional dignity for every citizen.",
    image: "/home-hero-bg.png",
  }),
};

export default function Page() {
  return <OurVisionPage />;
}
