import type { MetadataRoute } from "next";
import { getContent } from "@/lib/store";
export const dynamic = "force-static";
export default async function robots(): Promise<MetadataRoute.Robots> {
  const { brand } = await getContent();
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/admin"] }], sitemap: `${brand.siteUrl}/sitemap.xml` };
}
