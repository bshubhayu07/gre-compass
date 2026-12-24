import { AlertTriangle, CheckCircle2, ExternalLink } from "lucide-react";
import { formatReadableDate, isRecordStale } from "@/lib/format";

export function VerifiedBadge({
  lastVerifiedAt,
  sourceUrl,
  sourceLabel = "Official source",
}: {
  lastVerifiedAt: string;
  sourceUrl: string;
  sourceLabel?: string;
}) {
  const stale = isRecordStale(lastVerifiedAt);

  return (
    <div className="flex flex-wrap items-center gap-2.5 text-xs">
      <span
        style={
          stale
            ? {
                backgroundColor: "var(--marigold-tint)",
                color: "var(--marigold-ink)",
                borderColor: "var(--marigold-border)",
              }
            : {
                backgroundColor: "var(--mint-tint)",
                color: "var(--mint-ink)",
                borderColor: "var(--mint-border)",
              }
        }
        className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold"
      >
        {stale ? (
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
        Verified {formatReadableDate(lastVerifiedAt)}
        {stale ? " (check for updates)" : ""}
      </span>

      <a
        href={sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: "var(--sky-ink)" }}
        className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 hover:opacity-80"
      >
        {sourceLabel}
        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
      </a>
    </div>
  );
}
