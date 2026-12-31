import type { NextConfig } from "next";

const securityHeaders = [
  // No other site may show the app in a frame, which blocks clickjacking.
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites see only our domain, never full URLs such as reset links.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  // Hide the Next.js dev tools indicator (dev-only overlay in the corner).
  devIndicators: false,
  // Don't advertise the framework in every response.
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
};

export default nextConfig;
