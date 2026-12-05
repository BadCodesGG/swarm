import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // A plain array is checked after the app's own routes, so /llms.txt, /llms-full.txt and
  // /robots.txt still win.
  async rewrites() {
    return [
      // The IndexNow key file: an IndexNow key is 8 to 128 letters, digits or dashes.
      { source: "/:key([A-Za-z0-9-]{8,128}).txt", destination: "/indexnow/:key" },
    ];
  },
  // Only badcodes.dev may frame the site (the portfolio embeds it, click to load, on its project
  // page); every other site is refused.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self' https://badcodes.dev https://www.badcodes.dev" }],
      },
    ];
  },
};

export default nextConfig;
