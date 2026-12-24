import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );
  const now = new Date();

  const staticRoutes = [
    "",
    "/gre-guide",
    "/subjects",
    "/study-plan",
    "/recommender",
    "/universities",
    "/compare",
    "/loans",
    "/scholarships",
    "/roadmap",
    "/how-it-works",
    "/privacy",
    "/accessibility",
    "/credits",
    "/brand",
  ].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  let programRoutes: MetadataRoute.Sitemap = [];
  try {
    const programs = await prisma.program.findMany({
      select: { slug: true, lastVerifiedAt: true },
    });
    programRoutes = programs.map((p) => ({
      url: `${siteUrl}/programs/${p.slug}`,
      lastModified: new Date(`${p.lastVerifiedAt}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));
  } catch {
    // Allow build without live DB
  }

  return [...staticRoutes, ...programRoutes];
}
