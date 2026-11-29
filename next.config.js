/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

// Agents that ask for Markdown get the Markdown version of the same page.
const wantsMarkdown = [
  { type: "header", key: "accept", value: "(.*)text/markdown(.*)" },
];

// Pages that also exist as Markdown (see app/md/[[...slug]]/route.ts).
const guidePages = "connect|build|submit";

const nextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      // These URLs answer in HTML or Markdown depending on the Accept header,
      // so caches must keep the two apart.
      ...["/", `/:page(${guidePages})`, "/mcp/:id"].map((source) => ({
        source,
        headers: [{ key: "Vary", value: "Accept" }],
      })),
      {
        // A copy of content that already has its own indexable pages.
        source: "/llms-full.txt",
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        // "<page>.md" is the Markdown version of "<page>".
        { source: "/index.md", destination: "/md" },
        { source: `/:page(${guidePages}).md`, destination: "/md/:page" },
        { source: "/mcp/:id.md", destination: "/md/mcp/:id" },
        // The page URL itself, when the request prefers Markdown.
        { source: "/", has: wantsMarkdown, destination: "/md" },
        {
          source: `/:page(${guidePages})`,
          has: wantsMarkdown,
          destination: "/md/:page",
        },
        { source: "/mcp/:id", has: wantsMarkdown, destination: "/md/mcp/:id" },
      ],
    };
  },
};

export default nextConfig;
