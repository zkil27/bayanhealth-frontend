import { cn } from "@/lib/utils";
import { Check, Copy } from "lucide-react";
import { useState } from "react";

// A clickable primitive span object to copy the text.
// example: copying patient's number
//
// Overhaul 2026-11-28: the copy target is a real <button> (it was a clickable
// <span>, unreachable by keyboard and silent to screen readers), with a
// polite live region announcing "Copied".

export function CopySpan({
  leadingText,
  text,
}: {
  leadingText?: string;
  text: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <p className="flex items-center gap-2">
      {leadingText}
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy ${text}`}
        className="-mx-1 inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-(--radius-sm) px-1 tabular-nums outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {text}
        <span className="relative size-3.5" aria-hidden>
          <Copy
            className={cn(
              "absolute inset-0 size-full text-secondary transition-opacity duration-(--dur-base)",
              copied ? "opacity-0" : "opacity-100",
            )}
          />
          <Check
            className={cn(
              "absolute inset-0 size-full text-primary transition-opacity duration-(--dur-base)",
              copied ? "opacity-100" : "opacity-0",
            )}
          />
        </span>
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
    </p>
  );
}
