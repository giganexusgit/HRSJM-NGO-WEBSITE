const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://hrsjm.org").replace(/\/+$/, "");
const defaultSocialImage = `${siteUrl}/home-hero-bg.png`;

export interface PageSocialProps {
  title: string;
  description: string;
  urlPath?: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
}

export function toAbsoluteImageUrl(image?: string | null): string {
  if (!image || !image.trim()) return defaultSocialImage;
  const trimmed = image.trim();
  if (trimmed.startsWith("data:")) {
    return defaultSocialImage;
  }
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const ogApiMatch = trimmed.match(
    /^\/api\/(petitions|events|news|blogs|success-stories)\/([^/?#]+)\/image$/
  );
  if (ogApiMatch) {
    return `${siteUrl}/og/${ogApiMatch[1]}/${ogApiMatch[2]}.jpg`;
  }
  return `${siteUrl}${trimmed.startsWith("/") ? trimmed : `/${trimmed}`}`;
}

export function createOpenGraph({
  title,
  description,
  urlPath = "",
  image,
  imageAlt = "HRSJM",
  type = "website",
}: PageSocialProps) {
  const fullUrl = urlPath
    ? `${siteUrl}${urlPath.startsWith("/") ? urlPath : `/${urlPath}`}`
    : siteUrl;
  const imageUrl = toAbsoluteImageUrl(image);

  const isSquare = Boolean(image && (image.includes("logo") || image.includes("social-preview")));
  const imgWidth = isSquare ? 813 : 1200;
  const imgHeight = isSquare ? 825 : 630;

  const cleanUrl = imageUrl.split("?")[0].toLowerCase();
  const isJpg = cleanUrl.endsWith(".jpg") || cleanUrl.endsWith(".jpeg");
  const isPng = cleanUrl.endsWith(".png");
  const isWebp = cleanUrl.endsWith(".webp");
  const isApiImage = cleanUrl.includes("/api/") && cleanUrl.endsWith("/image");
  const mimeType = isJpg || isApiImage
    ? "image/jpeg"
    : isPng
    ? "image/png"
    : isWebp
    ? "image/webp"
    : undefined;

  return {
    type,
    locale: "en_IN",
    url: fullUrl,
    siteName: "HRSJM",
    title,
    description,
    images: [
      {
        url: imageUrl,
        secureUrl: imageUrl,
        width: imgWidth,
        height: imgHeight,
        alt: imageAlt,
        ...(mimeType ? { type: mimeType } : {}),
      },
    ],
  };
}

export function createTwitter({
  title,
  description,
  image,
  card = "summary_large_image",
}: {
  title: string;
  description: string;
  image?: string;
  card?: "summary" | "summary_large_image";
}) {
  const imageUrl = toAbsoluteImageUrl(image);

  return {
    card,
    title,
    description,
    images: [imageUrl],
    creator: "@hrsjm_president",
    site: "@hrsjm_president",
  };
}

export function createPageMetadata({
  title,
  description,
  urlPath = "",
  image,
  imageAlt,
  type = "website",
}: PageSocialProps) {
  const canonicalPath = urlPath
    ? urlPath.startsWith("/")
      ? urlPath
      : `/${urlPath}`
    : "/";

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: createOpenGraph({ title, description, urlPath: canonicalPath, image, imageAlt, type }),
    twitter: createTwitter({ title, description, image, card: "summary_large_image" }),
  };
}
