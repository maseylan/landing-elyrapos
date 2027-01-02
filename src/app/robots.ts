import type { MetadataRoute } from "next";

export const dynamic = "force-static";

// Landing di eylanstudio.online; override lewat env NEXT_PUBLIC_SITE_URL kalau domain berubah
const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://eylanstudio.online";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
