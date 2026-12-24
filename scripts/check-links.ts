import { UNIVERSITIES_SEED } from "../prisma/data/universities";
import { PROGRAMS_SEED } from "../prisma/data/programs";
import { LOAN_PROVIDERS_SEED } from "../prisma/data/loan-providers";
import { SUBJECT_TESTS_SEED } from "../prisma/data/subject-tests";
import { isSafeHttpsUrl } from "../src/lib/security";
import { isRecordStale } from "../src/lib/format";

interface CheckItem {
  kind: string;
  slug: string;
  url: string;
  lastVerifiedAt: string;
}

async function checkUrl(url: string): Promise<{ status: number | string; ok: boolean }> {
  if (!isSafeHttpsUrl(url)) {
    return { status: "UNSAFE_URL", ok: false };
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "GRE-Compass-Link-Checker/1.0 (+https://github.com)",
      },
    });
    clearTimeout(timer);
    // Many university sites reject HEAD with 403/405 even when live; treat 2xx/3xx/403/405 as reachable warning
    if (res.ok || (res.status >= 300 && res.status < 400)) {
      return { status: res.status, ok: true };
    }
    return { status: res.status, ok: res.status === 403 || res.status === 405 };
  } catch (err) {
    return {
      status: err instanceof Error ? err.name : "FETCH_ERROR",
      ok: false,
    };
  }
}

async function main() {
  const items: CheckItem[] = [
    ...UNIVERSITIES_SEED.map((u) => ({
      kind: "university",
      slug: u.slug,
      url: u.sourceUrl,
      lastVerifiedAt: u.lastVerifiedAt,
    })),
    ...PROGRAMS_SEED.map((p) => ({
      kind: "program",
      slug: p.slug,
      url: p.sourceUrl,
      lastVerifiedAt: p.lastVerifiedAt,
    })),
    ...LOAN_PROVIDERS_SEED.map((l) => ({
      kind: "loan-provider",
      slug: l.slug,
      url: l.sourceUrl,
      lastVerifiedAt: l.lastVerifiedAt,
    })),
    ...SUBJECT_TESTS_SEED.map((s) => ({
      kind: "subject-test",
      slug: s.slug,
      url: s.sourceUrl,
      lastVerifiedAt: s.lastVerifiedAt,
    })),
  ];

  const stale = items.filter((item) => isRecordStale(item.lastVerifiedAt));
  const uniqueUrls = Array.from(new Set(items.map((i) => i.url)));

  const lines: string[] = [
    "# Weekly Data Freshness & Source Link Report",
    "",
    `Generated: ${new Date().toISOString().slice(0, 10)}`,
    `Total records checked: ${items.length}`,
    `Unique source URLs: ${uniqueUrls.length}`,
    `Stale records (>90 days): ${stale.length}`,
    "",
  ];

  if (stale.length > 0) {
    lines.push("## Stale Records (>90 days since last verification)");
    for (const s of stale) {
      lines.push(
        `- **${s.kind}** \`${s.slug}\` (last verified: ${s.lastVerifiedAt}) — ${s.url}`,
      );
    }
    lines.push("");
  }

  const broken: { url: string; status: number | string }[] = [];
  for (const url of uniqueUrls) {
    const res = await checkUrl(url);
    if (!res.ok) {
      broken.push({ url, status: res.status });
    }
  }

  lines.push(`## Broken / Unreachable Links (${broken.length})`);
  if (broken.length === 0) {
    lines.push(
      "All unique source URLs responded cleanly or returned bot-protection codes.",
    );
  } else {
    for (const b of broken) {
      lines.push(`- \`${b.status}\` — ${b.url}`);
    }
  }

  console.log(lines.join("\n"));
}

main().catch((err) => {
  console.error("Link checker failed:", err);
  process.exit(1);
});
