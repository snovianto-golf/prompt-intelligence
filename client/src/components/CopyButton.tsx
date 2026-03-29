/**
 * CopyButton — Copies text to clipboard with visual feedback.
 * Brutalist style: no rounded corners, thick border, instant state toggle.
 */

import { useState } from "react";

interface CopyButtonProps {
  text: string;
  dark?: boolean;
}

export default function CopyButton({ text, dark = false }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const el = document.createElement("textarea");
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const base = dark
    ? "border-[2px] border-white/30 text-white/60 hover:border-white hover:text-white"
    : "border-[2px] border-black/30 text-black/50 hover:border-black hover:text-black";

  return (
    <button
      onClick={handleCopy}
      className={`
        ${base}
        px-4 py-2 text-xs font-mono tracking-widest uppercase
        transition-colors duration-150 flex items-center gap-2
      `}
      aria-label="Copy to clipboard"
    >
      {copied ? (
        <>
          <span>✓</span>
          <span>Copied</span>
        </>
      ) : (
        <>
          <span>⎘</span>
          <span>Copy</span>
        </>
      )}
    </button>
  );
}
