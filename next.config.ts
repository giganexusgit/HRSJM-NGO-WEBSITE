import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

const cspDirectives = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://sdk.cashfree.com https://*.cashfree.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https: http:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self' https: http: ws: wss: https://*.cashfree.com",
  "frame-src 'self' https://www.google.com https://maps.google.com https://*.google.com https://www.youtube.com https://youtube.com https://www.youtube-nocookie.com https://*.cashfree.com https://payments.cashfree.com https://payments-test.cashfree.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self' https://*.cashfree.com https://payments.cashfree.com https://payments-test.cashfree.com",
];

// Note: Trusted Types requires all dynamic script/HTML injection to use registered policies.
// In development, Turbopack HMR and React DevTools dynamically inject scripts & styles,
// so Trusted Types must only be enabled in production to prevent breaking local development.
if (!isDev) {
  cspDirectives.push("trusted-types default nextjs#bundler 'allow-duplicates'");
}

const securityHeaders = [
  // 1. Prevent Clickjacking: Page Can Be Embedded in Other Sites
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  // 2. Missing HTTPS Strict-Transport-Security (HSTS)
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // 3. Prevent MIME-sniffing
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  // 4. Referrer Policy
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  // 5. Permissions Policy
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  // 6. Cross-Origin Policies (allow preview scrapers and social sharing)
  {
    key: "Cross-Origin-Opener-Policy",
    value: "same-origin-allow-popups",
  },
  {
    key: "Cross-Origin-Resource-Policy",
    value: "cross-origin",
  },
  // 7. Content Security Policy (CSP)
  {
    key: "Content-Security-Policy",
    value: cspDirectives.join("; "),
  },
];

const nextConfig: NextConfig = {
  // Always render full OG/Twitter metadata inside <head> for all user-agents (prevents X/Twitter & WhatsApp Desktop from seeing an empty <head>)
  htmlLimitedBots: /.*/,
  // Compress assets using gzip/brotli
  compress: true,
  // Optimize package imports for smaller bundles & faster execution
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 96],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
  async headers() {
    // Only apply strict security headers in production to avoid blocking localhost development & Turbopack HMR
    if (process.env.NODE_ENV !== "production") {
      return [];
    }

    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // Cache static public assets aggressively and allow social preview scrapers
        source: "/:all*(svg|jpg|png|webp|avif|ico|woff|woff2)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
          {
            key: "Access-Control-Allow-Origin",
            value: "*",
          },
          {
            key: "Cross-Origin-Resource-Policy",
            value: "cross-origin",
          },
        ],
      },
      {
        // Membership categories preview caching for crawlers & CDN
        source: "/membership/categories",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
          },
          {
            key: "Cross-Origin-Resource-Policy",
            value: "cross-origin",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/og/petitions/:id.jpg",
        destination: "/api/petitions/:id/image",
      },
      {
        source: "/og/events/:id.jpg",
        destination: "/api/events/:id/image",
      },
      {
        source: "/og/news/:id.jpg",
        destination: "/api/news/:id/image",
      },
      {
        source: "/og/blogs/:id.jpg",
        destination: "/api/blogs/:id/image",
      },
      {
        source: "/og/success-stories/:id.jpg",
        destination: "/api/success-stories/:id/image",
      },
    ];
  },
  /* The old Success Stories category listing is retired from the active
     flow - anyone landing on it is sent to the dedicated page instead. */
  async redirects() {
    return [
      {
        source: "/news/category/success-stories",
        destination: "/success-stories",
        permanent: true,
      },
      {
        source: "/petition",
        destination: "/petitions",
        permanent: true,
      },
      {
        source: "/login",
        destination: "https://app.hrsjm.org/",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
