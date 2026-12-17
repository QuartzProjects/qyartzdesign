import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import type { MDXContent } from "mdx/types";
import type { StaticImageData } from "next/image";

import { services, type ServiceKey } from "./services";
import { isProductionDeployment } from "./site";

/**
 * Journal posts are MDX files in /content/journal, one per post; the file name is
 * the URL (content/journal/my-post.mdx → /journal/my-post). Each starts with:
 *
 *   ---
 *   title: "Post title"
 *   date: 2026-12-02            (publication date, YYYY-MM-DD)
 *   updated: 2026-12-10         (optional)
 *   excerpt: "One or two sentences for the journal page, search results and social cards."
 *   cover: work/boutique-fit-out.jpg   (an image in src/assets)
 *   coverAlt: "What the cover shows, for screen readers"
 *   coverPosition: 50% 40%      (optional: which part of the cover to keep when cropped)
 *   service: retail-commercial  (optional: the service the closing enquiry link offers)
 *   draft: true                 (drafts show on previews and locally, never on the live site)
 *   ---
 *
 * The build fails with the file name if a post is missing something.
 *
 * A Markdown quote (a paragraph starting with "> ") is set as a pull quote: use it for a
 * line lifted from the article, or for someone's words with a <cite> after them.
 *
 * The Journal stays out of the navigation, footer and sitemap, and /journal is a 404, until
 * at least one post is published (draft: false). Posts in content/journal/_drafts are never
 * built: they are the placeholder articles, kept for reference. `npm run test:e2e:journal`
 * builds with JOURNAL_INCLUDE_DRAFTS_FOLDER=1 so the article template can still be tested
 * against them (as drafts, and never on the live site).
 */

export type Post = {
  slug: string;
  /** Path of the MDX file under content/journal, without ".mdx". */
  file: string;
  title: string;
  date: string;
  updated?: string;
  excerpt: string;
  cover: StaticImageData;
  coverAlt: string;
  coverPosition: string;
  service?: ServiceKey;
  draft: boolean;
  words: number;
  readingMinutes: number;
};

const DIR = path.join(process.cwd(), "content", "journal");
const DRAFTS_FOLDER = "_drafts";
const WORDS_PER_MINUTE = 225;

type Frontmatter = Record<string, string | boolean>;

function parseFrontmatter(file: string, source: string): { data: Frontmatter; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  if (!match) throw new Error(`${file}: the post must start with a --- frontmatter block`);
  const data: Frontmatter = {};
  for (const line of match[1]!.split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    const field = /^([A-Za-z]+):\s*(.*?)\s*$/.exec(line);
    if (!field) throw new Error(`${file}: cannot read the frontmatter line "${line}"`);
    let value = field[2]!;
    if (/^(["']).*\1$/.test(value)) value = value.slice(1, -1);
    data[field[1]!] = value === "true" ? true : value === "false" ? false : value;
  }
  return { data, body: source.slice(match[0].length) };
}

/** Words a reader reads: MDX imports, comments, tags and link targets left out. */
export function countWords(body: string): number {
  const text = body
    .replace(/^\s*(import|export)\s.*$/gm, " ")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\]\([^)]*\)/g, "]");
  return text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)?.length ?? 0;
}

function required(file: string, data: Frontmatter, key: string): string {
  const value = data[key];
  if (typeof value !== "string" || !value) throw new Error(`${file}: "${key}" is missing from the frontmatter`);
  return value;
}

function isoDate(file: string, key: string, value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`))) {
    throw new Error(`${file}: "${key}" must be a date written YYYY-MM-DD, not "${value}"`);
  }
  return value;
}

async function readPost(file: string): Promise<Post> {
  const slug = path.basename(file).replace(/\.mdx$/, "");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`${file}: use lower-case letters, numbers and hyphens in post file names`);
  }
  const { data, body } = parseFrontmatter(file, readFileSync(path.join(DIR, file), "utf8"));

  const coverFile = required(file, data, "cover");
  let cover: StaticImageData;
  try {
    cover = ((await import(`../assets/${coverFile}`)) as { default: StaticImageData }).default;
  } catch {
    throw new Error(`${file}: the cover "${coverFile}" is not in src/assets`);
  }

  const service = data.service;
  if (service !== undefined && !services.some((s) => s.key === service)) {
    throw new Error(`${file}: "service" must be one of ${services.map((s) => s.key).join(", ")}`);
  }
  if (data.draft !== undefined && typeof data.draft !== "boolean") {
    throw new Error(`${file}: "draft" must be true or false`);
  }

  const words = countWords(body);
  return {
    slug,
    file: file.replace(/\.mdx$/, ""),
    title: required(file, data, "title"),
    date: isoDate(file, "date", required(file, data, "date")),
    updated: typeof data.updated === "string" ? isoDate(file, "updated", data.updated) : undefined,
    excerpt: required(file, data, "excerpt"),
    cover,
    coverAlt: required(file, data, "coverAlt"),
    coverPosition: typeof data.coverPosition === "string" ? data.coverPosition : "50% 50%",
    service: service as ServiceKey | undefined,
    // Anything still in the _drafts folder is a draft, whatever its frontmatter says.
    draft: data.draft === true || file.startsWith(`${DRAFTS_FOLDER}/`),
    words,
    readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
  };
}

/** The _drafts folder is read only for testing the article template, and never on the live site. */
function includeDraftsFolder(): boolean {
  return process.env.JOURNAL_INCLUDE_DRAFTS_FOLDER === "1" && !isProductionDeployment();
}

function postFiles(): string[] {
  const files = readdirSync(DIR).filter((f) => f.endsWith(".mdx"));
  if (!includeDraftsFolder()) return files;
  const drafts = readdirSync(path.join(DIR, DRAFTS_FOLDER)).filter((f) => f.endsWith(".mdx"));
  return [...files, ...drafts.map((f) => `${DRAFTS_FOLDER}/${f}`)];
}

let all: Promise<Post[]> | undefined;

/** Every post, drafts included, newest first. */
function allPosts(): Promise<Post[]> {
  all ??= Promise.all(postFiles().map(readPost)).then((posts) => posts.toSorted((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title)));
  return all;
}

/** Drafts are for review: they never reach the live site. */
export function showDrafts(): boolean {
  return !isProductionDeployment();
}

/** The posts this deployment shows, newest first. */
export async function getPosts(): Promise<Post[]> {
  const posts = await allPosts();
  return showDrafts() ? posts : posts.filter((p) => !p.draft);
}

/** Posts approved for the live site. The Journal is linked from the site only once there is one. */
export async function getPublishedPosts(): Promise<Post[]> {
  return (await allPosts()).filter((p) => !p.draft);
}

export async function getPost(slug: string): Promise<Post | undefined> {
  return (await getPosts()).find((p) => p.slug === slug);
}

export async function loadPostContent(post: Post): Promise<MDXContent> {
  return ((await import(`../../content/journal/${post.file}.mdx`)) as { default: MDXContent }).default;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function formatDate(date: string): string {
  return dateFormat.format(new Date(`${date}T00:00:00Z`));
}
