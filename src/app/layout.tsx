import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import TestingPhaseModal from "@/components/ui/TestingPhaseModal";
import ScrollToTopOnNav from "@/components/layout/ScrollToTopOnNav";
import ScrollToTopButton from "@/components/ui/ScrollToTopButton";
import JsonLd from "@/components/seo/JsonLd";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://hrsjm.org";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "HRSJM - Human Rights and Social Justice Mission India",
    template: "%s | HRSJM",
  },
  description:
    "HRSJM is a registered nationwide NGO in India defending constitutional rights, legal aid, social justice, women empowerment, and citizen welfare.",
  keywords: [
    "Human Rights NGO India",
    "HRSJM",
    "Human Rights and Social Justice Mission",
    "Legal Aid NGO",
    "File Human Rights Complaint India",
    "Social Justice Organization",
    "NGO Membership India",
    "मानव अधिकार संगठन",
    "मानव अधिकार एवं सामाजिक न्याय मिशन",
  ],
  authors: [{ name: "Human Rights and Social Justice Mission", url: siteUrl }],
  creator: "Human Rights and Social Justice Mission",
  publisher: "HRSJM",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "HRSJM - Human Rights and Social Justice Mission",
    title: "HRSJM - Human Rights and Social Justice Mission India",
    description:
      "Join HRSJM, India's leading human rights NGO. Defending constitutional rights, free legal justice, women empowerment and social justice.",
    images: [
      {
        url: `${siteUrl}/logo.png`,
        secureUrl: `${siteUrl}/logo.png`,
        width: 813,
        height: 825,
        type: "image/png",
        alt: "HRSJM Official Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    site: "@hrsjm_president",
    creator: "@hrsjm_president",
    title: "HRSJM - Human Rights and Social Justice Mission India",
    description:
      "Join HRSJM, India's leading human rights NGO. Defending constitutional rights, free legal justice, women empowerment and social justice.",
    images: [`${siteUrl}/logo.png`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon.png", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "NGO",
  name: "Human Rights and Social Justice Mission",
  alternateName: ["HRSJM", "मानव अधिकार एवं सामाजिक न्याय मिशन"],
  url: siteUrl,
  logo: `${siteUrl}/logo.png`,
  image: `${siteUrl}/logo.png`,
  sameAs: [
    "https://www.facebook.com/HumanRightsSocialJusticeMissionNgo",
    "https://x.com/hrsjm_president",
    "https://www.instagram.com/humanrights_hrsjm/",
    "https://www.youtube.com/@humanrightssocialjustice",
  ],
  description:
    "Human Rights and Social Justice Mission is a nationwide organization working for human rights, dignity, equality, legal awareness, and social justice across India.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Sir Mathuradas Vasanji Rd, Chimatpada, Marol Naka, Andheri East",
    addressLocality: "Mumbai",
    addressRegion: "Maharashtra",
    postalCode: "400059",
    addressCountry: "IN",
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+91-7021057853",
    contactType: "Enquiry & Public Support",
    areaServed: "IN",
    availableLanguage: ["English", "Hindi"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        {/* Preload critical LCP Hero image & preconnect fonts to accelerate rendering */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="preload"
          as="image"
          href="/home-hero-bg.png"
          type="image/png"
          fetchPriority="high"
        />
        {/* Backward-compatibility image fallbacks for WhatsApp and legacy scrapers */}
        <link rel="image_src" href={`${siteUrl}/logo.png`} />
        <meta itemProp="image" content={`${siteUrl}/logo.png`} />
        <JsonLd schema={organizationSchema} />
      </head>
      <body suppressHydrationWarning>
        <ScrollToTopOnNav />
        <TestingPhaseModal />
        <Header />
        <main>{children}</main>
        <Footer />
        <ScrollToTopButton />
      </body>
    </html>
  );
}
