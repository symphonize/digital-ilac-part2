import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const config: NextConfig = {
  poweredByHeader: false,
  images: { unoptimized: true },
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  async headers() {
    return [{ source: "/:path*", headers: [
      // The application may frame itself, for the phone view; no other site may.
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    ] }];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/secure-sdlc", destination: "/secure-sdlc/index.html" },
        { source: "/secure-sdlc/", destination: "/secure-sdlc/index.html" },
      ],
    };
  },
};
export default createNextIntlPlugin()(config);
