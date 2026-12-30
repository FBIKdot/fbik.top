import { createContentLoader } from "vitepress";

interface Post {
  date: string;
  title: string;
  url: string;
  tags: string[];
  englishTitle?: string;
}

function formatDate(date: unknown): string {
  if (date instanceof Date) {
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, "0");
    const d = String(date.getUTCDate()).padStart(2, "0");
    return `${y}.${m}.${d}`;
  }
  if (typeof date === "string") return date.replaceAll("-", ".");
  return "";
}

function toTags(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.map((tag) => String(tag));
  return [];
}

export default createContentLoader(["blog/**/*.md", "en/blog/**/*.md"], {
  transform(raw): Post[] {
    const translations = new Map(
      raw
        .filter((page) => page.url.startsWith("/en/blog/"))
        .map((page) => [page.url.slice(3), page.frontmatter.title]),
    );
    return raw
      .filter((page) => page.url.startsWith("/blog/") && !page.url.startsWith("/blog/drafts/"))
      .map((page) => {
        const { date, title, tag, tags } = page.frontmatter;
        return {
          date: formatDate(date),
          title,
          englishTitle: translations.get(page.url),
          url: page.url,
          tags: toTags(tag ?? tags),
        };
      })
      .filter((post) => post.title && post.date)
      .sort((a, b) => b.date.localeCompare(a.date));
  },
});
