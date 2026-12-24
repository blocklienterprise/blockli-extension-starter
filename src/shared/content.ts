// Small helpers for reading posts. A post's fields depend on where it comes from:
// WordPress posts send `title: { rendered }` and `featured_media_url`, while
// post types from CPT Sources send the fields picked there (`title`, `excerpt`,
// `content`, `cover`…). These helpers read either shape.
import type { ContentItem } from "@blocklienterprise/runtime";

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#039;": "'",
  "&#39;": "'",
  "&nbsp;": " ",
  "&#8217;": "’",
  "&#8216;": "‘",
  "&#8220;": "“",
  "&#8221;": "”",
  "&#8211;": "–",
  "&#8212;": "—",
  "&hellip;": "…",
  "&#8230;": "…",
};

/** A field's HTML, from either a plain string or WordPress's `{ rendered }`. */
export function htmlOf(value: unknown): string {
  return typeof value === "string"
    ? value
    : value && typeof value === "object" && typeof (value as { rendered?: unknown }).rendered === "string"
      ? (value as { rendered: string }).rendered
      : "";
}

/** Text without HTML tags, with common entities turned back into characters. */
export function plainText(value: unknown): string {
  return htmlOf(value)
    .replace(/<\/(p|div|h[1-6]|li)>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&[#a-z0-9]+;/gi, (entity) => ENTITIES[entity.toLowerCase()] ?? entity)
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n\s*/g, "\n\n")
    .trim();
}

export function itemTitle(item: ContentItem | null | undefined): string {
  if (!item) return "";
  return plainText(item.title) || plainText(item.name) || "Untitled";
}

export function itemSummary(item: ContentItem | null | undefined): string {
  if (!item) return "";
  return plainText(item.excerpt) || plainText(item.description);
}

export function itemBody(item: ContentItem | null | undefined): string {
  if (!item) return "";
  return plainText(item.content) || itemSummary(item);
}

/** The post's picture address, or "" when it has none. */
export function itemImage(item: ContentItem | null | undefined): string {
  if (!item) return "";
  // WordPress sends the featured image in the embedded data, not on the post itself.
  const embedded = (item as { _embedded?: Record<string, unknown> })._embedded;
  const media = embedded?.["wp:featuredmedia"];
  const featured = Array.isArray(media) ? (media[0] as { source_url?: unknown } | undefined)?.source_url : undefined;
  const candidates = [featured, item.cover, item.featured_media_url, item.image, item.thumbnail];
  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate) return candidate;
    if (candidate && typeof candidate === "object") {
      const src = (candidate as { src?: unknown; url?: unknown }).src ?? (candidate as { url?: unknown }).url;
      if (typeof src === "string" && src) return src;
    }
  }
  return "";
}

/** The post's date in the phone's language, or "" when it has none. */
export function itemDate(item: ContentItem | null | undefined): string {
  const value = item?.date;
  if (typeof value !== "string" || !value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function itemLink(item: ContentItem | null | undefined): string {
  return typeof item?.link === "string" ? item.link : "";
}
