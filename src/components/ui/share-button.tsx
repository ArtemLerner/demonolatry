"use client";

import * as React from "react";

interface ShareButtonProps {
  url?: string;
  text?: string;
  className?: string;
}

/**
 * 1-click viral share hook: copies booking page URL to clipboard
 * and offers native Web Share API on mobile (Telegram, WhatsApp, etc.).
 */
export function ShareButton({
  url = typeof window !== "undefined" ? window.location.href : "",
  text = "Забронируйте сеанс у Maragel — ответ в течение 24 часов",
  className = "",
}: ShareButtonProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    if (!url) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Maragel", text, url });
        return;
      } catch {
        // fall through to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard not available
    }
  };

  return (
    <button
      onClick={handleCopy}
      aria-label={copied ? "Скопировано" : "Скопировать ссылку"}
      className={React.useMemo(() => {
        const base =
          "inline-flex items-center gap-2 px-4 py-2 rounded border border-hairline bg-surface text-ink text-xs font-medium hover:bg-surface-2 transition-colors min-h-[40px]";
        return className ? `${base} ${className}` : base;
      }, [className])}
    >
      {copied ? (
        <>
          <span className="text-gold">✓ Скопировано</span>
        </>
      ) : (
        <>
          <span className="w-3 h-3">
            <svg
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              className="w-full h-full"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
              />
            </svg>
          </span>
          <span>Скопировать ссылку</span>
        </>
      )}
    </button>
  );
}

export default ShareButton;
