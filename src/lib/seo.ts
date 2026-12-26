import type { Metadata } from "next";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
  /\/$/,
  "",
);

export function getCanonicalUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? `${siteUrl}/` : `${siteUrl}${normalized}`;
}

export function buildPageMetadata({
  path,
  title,
  description,
}: {
  path: string;
  title?: string;
  description: string;
}): Metadata {
  const canonical = getCanonicalUrl(path);
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical },
    openGraph: {
      url: canonical,
      ...(title ? { title: `${title} | GRE Compass` } : {}),
      description,
    },
    twitter: {
      ...(title ? { title: `${title} | GRE Compass` } : {}),
      description,
    },
  };
}
