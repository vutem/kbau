import type { MetadataRoute } from "next";
import { getContent } from "@/lib/store";
export const dynamic = "force-static";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { brand } = await getContent();
  return [{ url: brand.siteUrl, lastModified: new Date(), changeFrequency: "weekly", priority: 1 }];
}
