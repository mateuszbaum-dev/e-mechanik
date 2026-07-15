import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  redirects: async () => [
    { source: "/mechanicy", destination: "/mechanics", permanent: true },
    { source: "/mechanicy/:slug", destination: "/mechanics/:slug", permanent: true },
    { source: "/jak-to-dziala", destination: "/how-it-works", permanent: true },
    { source: "/dla-mechanikow", destination: "/for-mechanics", permanent: true },
    { source: "/kontakt", destination: "/contact", permanent: true },
    { source: "/polityka-prywatnosci", destination: "/privacy-policy", permanent: true },
    { source: "/regulamin", destination: "/terms", permanent: true },
    { source: "/rezerwacja/:mechanicId", destination: "/booking/:mechanicId", permanent: true },
  ],
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
        { key: "X-Frame-Options", value: "DENY" }
      ]
    }
  ]
};

export default nextConfig;
