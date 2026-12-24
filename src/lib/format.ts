export const STALE_THRESHOLD_DAYS = 90;

export function parseIsoDate(dateStr: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed;
}

export function daysSinceDate(dateStr: string, referenceDate: Date = new Date()): number {
  const parsed = parseIsoDate(dateStr);
  if (!parsed) return Number.POSITIVE_INFINITY;
  const diffMs = referenceDate.getTime() - parsed.getTime();
  return Math.max(0, Math.floor(diffMs / 86_400_000));
}

export function isRecordStale(
  dateStr: string,
  referenceDate: Date = new Date(),
): boolean {
  return daysSinceDate(dateStr, referenceDate) > STALE_THRESHOLD_DAYS;
}

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function formatReadableDate(dateStr: string): string {
  const parsed = parseIsoDate(dateStr);
  if (!parsed) return dateStr;
  const day = parsed.getUTCDate();
  const month = MONTHS_SHORT[parsed.getUTCMonth()] ?? "";
  const year = parsed.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

export function formatMoney(
  amount: number | null | undefined,
  currency: string = "USD",
): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return "Not available";
  }
  if (currency === "INR") {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatInrCompact(amountInr: number): string {
  if (!Number.isFinite(amountInr)) return "Not available";
  const abs = Math.abs(amountInr);
  const sign = amountInr < 0 ? "-" : "";
  if (abs >= 10_000_000) {
    return `${sign}₹${(abs / 10_000_000).toFixed(2)} Cr`;
  }
  if (abs >= 100_000) {
    return `${sign}₹${(abs / 100_000).toFixed(2)} L`;
  }
  return `${sign}₹${Math.round(abs).toLocaleString("en-IN")}`;
}

export function formatGrePolicyLabel(policy: string): string {
  switch (policy) {
    case "REQUIRED":
      return "GRE Required";
    case "STRONGLY_RECOMMENDED":
      return "Strongly Recommended";
    case "OPTIONAL":
      return "GRE Optional";
    case "NOT_ACCEPTED":
      return "Not Accepted / Not Considered";
    default:
      return policy;
  }
}

export function formatTierLabel(tier: string): string {
  switch (tier) {
    case "SELECTIVE":
      return "Highly Selective";
    case "STRONG":
      return "Strong / Competitive";
    case "ACCESSIBLE":
      return "Broadly Accessible";
    default:
      return tier;
  }
}

export function formatLenderCategory(category: string): string {
  switch (category) {
    case "PUBLIC_INDIA":
      return "Public-Sector Bank (India)";
    case "PRIVATE_INDIA":
      return "Private Bank / NBFC (India)";
    case "INTERNATIONAL":
      return "International Lender";
    default:
      return category;
  }
}
