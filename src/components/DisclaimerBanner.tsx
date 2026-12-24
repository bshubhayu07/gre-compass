import { ShieldAlert } from "lucide-react";

export function DisclaimerBanner({
  text = "Information is indicative and changes often. Always confirm with the official university, ETS, or lender website.",
  className = "",
}: {
  text?: string;
  className?: string;
}) {
  return (
    <div
      role="note"
      style={{
        backgroundColor: "var(--marigold-tint)",
        borderColor: "var(--marigold-border)",
        color: "var(--marigold-ink)",
      }}
      className={`flex items-start gap-3 rounded-[20px] border-[1.5px] px-4 py-3.5 text-sm leading-relaxed ${className}`}
    >
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p>{text}</p>
    </div>
  );
}
