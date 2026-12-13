// src/utils/seo.ts
interface SEOOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  ogImage?: string;
}

const SITE_URL = "https://www.kalashreehomz.co";

export function applyPageSEO({
  title,
  description,
  canonicalPath = "/",
  ogImage = `${SITE_URL}/og-image.png`,
}: SEOOptions) {
  document.title = title;

  const upsertMeta = (attr: "name" | "property", key: string, content: string) => {
    let el = document.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content);
  };

  const fullUrl = `${SITE_URL}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;

  upsertMeta("name", "description", description);
  upsertMeta("property", "og:title", title);
  upsertMeta("property", "og:description", description);
  upsertMeta("property", "og:url", fullUrl);
  upsertMeta("property", "og:image", ogImage);
  upsertMeta("name", "twitter:title", title);
  upsertMeta("name", "twitter:description", description);
  upsertMeta("name", "twitter:image", ogImage);

  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    document.head.appendChild(canonical);
  }
  canonical.setAttribute("href", fullUrl);
}