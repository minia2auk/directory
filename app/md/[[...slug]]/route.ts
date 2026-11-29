import { markdownFor, markdownPaths } from "../../../components/markdown";
import { SITE_URL } from "../../../components/site";

// Markdown versions of the pages. next.config.js maps "<page>.md" and
// "Accept: text/markdown" requests for a page onto this route.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return markdownPaths().map((slug) => ({ slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug?: string[] }> },
) {
  const { slug = [] } = await params;
  const markdown = markdownFor(slug);
  if (markdown === null) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // The HTML page is the one search engines should index.
      Link: `<${SITE_URL}/${slug.join("/")}>; rel="canonical"`,
      "X-Robots-Tag": "noindex, follow",
      Vary: "Accept",
    },
  });
}
