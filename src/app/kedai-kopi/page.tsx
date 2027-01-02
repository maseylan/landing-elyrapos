import { pageMetadata } from "@/lib/seo";
import BusinessPage from "@/components/BusinessPage";
import { BUSINESS_PAGES } from "@/lib/site";

const page = BUSINESS_PAGES.find((p) => p.slug === "kedai-kopi")!;

export const metadata = pageMetadata(
  `/${page.slug}`,
  page.meta.title,
  page.meta.description,
);

export default function KedaiKopiPage() {
  return <BusinessPage page={page} />;
}
