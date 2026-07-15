import type { MetadataRoute } from "next";
import { listMechanics } from "@/lib/repository";
import { absoluteUrl } from "@/lib/utils";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const generatedAt = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: generatedAt, changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/mechanics"), lastModified: generatedAt, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/how-it-works"), lastModified: generatedAt, changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/for-mechanics"), lastModified: generatedAt, changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/contact"), lastModified: generatedAt, changeFrequency: "monthly", priority: 0.5 },
    { url: absoluteUrl("/privacy-policy"), lastModified: generatedAt, changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/terms"), lastModified: generatedAt, changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/cookies"), lastModified: generatedAt, changeFrequency: "yearly", priority: 0.3 },
  ];

  try {
    const mechanics = await listMechanics();
    const mechanicRoutes: MetadataRoute.Sitemap = mechanics.map((mechanic) => ({
      url: absoluteUrl(`/mechanics/${mechanic.slug}`),
      lastModified: generatedAt,
      changeFrequency: "weekly",
      priority: mechanic.isFeatured ? 0.85 : 0.75,
    }));
    return [...staticRoutes, ...mechanicRoutes];
  } catch {
    // Keep the public sitemap available during temporary database outages.
    return staticRoutes;
  }
}
