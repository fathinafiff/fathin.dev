import { getBlogPosts } from "@/data/blog";

export type PostItem = {
  title: string;
  href: string;
  date: string; // ISO
  summary: string;
  image?: string;
  external: boolean;
};

const MEDIUM_FEED = "https://medium.com/feed/@fathinafiff";

const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .trim();

const pick = (xml: string, tag: string) =>
  xml
    .match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1]
    ?.replace(/^<!\[CDATA\[|\]\]>$/g, "") ?? "";

// shortcut: Medium RSS only returns the 10 latest stories, switch to an API/scrape if older ones must show.
export async function getMediumPosts(): Promise<PostItem[]> {
  try {
    const res = await fetch(MEDIUM_FEED, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const xml = await res.text();
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
      const content = pick(item, "content:encoded");
      const firstP = content.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? "";
      return {
        title: decode(pick(item, "title")),
        href: pick(item, "link").split("?")[0],
        date: new Date(pick(item, "pubDate")).toISOString(),
        summary: decode(firstP),
        image: content.match(/<img[^>]+src="([^"]+)"/)?.[1],
        external: true,
      };
    });
  } catch {
    return []; // Medium down should never break the blog
  }
}

const key = (title: string) => title.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Local posts plus Medium stories, newest first. A Medium copy of a local post is dropped. */
export async function getAllPosts(): Promise<PostItem[]> {
  const [local, medium] = await Promise.all([getBlogPosts(), getMediumPosts()]);
  const localItems: PostItem[] = local.map((p) => ({
    title: p.metadata.title,
    href: `/blog/${p.slug}`,
    date: new Date(p.metadata.publishedAt).toISOString(),
    summary: p.metadata.summary ?? "",
    image: p.metadata.image,
    external: false,
  }));
  const seen = new Set(localItems.map((p) => key(p.title)));
  return [...localItems, ...medium.filter((p) => !seen.has(key(p.title)))].sort(
    (a, b) => b.date.localeCompare(a.date),
  );
}
