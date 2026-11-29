/**
 * Page copy as data. Each page renders it as HTML and lib/markdown.ts renders
 * the same data as Markdown, so the two can never say different things.
 */

export type Step = {
  title: string;
  body: string;
  code?: string;
  /** The language of `code`, for the Markdown fence. */
  lang?: "bash" | "json" | "ts" | "text";
  /** Offer a copy button under the code. */
  copy?: boolean;
  link?: { label: string; href: string };
};

export type FaqItem = { question: string; answer: string };

export type GuideMeta = {
  /** The page's <title> and share title. */
  metaTitle: string;
  /** The Markdown H1 and the name used in link lists. */
  title: string;
  /** One or two sentences: the meta description and the Markdown summary. */
  summary: string;
  /** What the guide covers, for link lists. */
  covers: string;
};
