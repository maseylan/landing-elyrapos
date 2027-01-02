import type { Metadata } from "next";

export const SITE_ORIGIN = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://eylanstudio.online",
).origin;

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = new URL(path, SITE_ORIGIN).href;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: "Elyra POS",
      url,
      title,
      description,
    },
  };
}
