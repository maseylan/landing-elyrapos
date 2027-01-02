import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "@/lib/seo";
import { BUSINESS_PAGES } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/pricing", "/faq", ...BUSINESS_PAGES.map((page) => `/${page.slug}`)];
  return paths.map((path) => ({ url: new URL(path, SITE_ORIGIN).href }));
}
