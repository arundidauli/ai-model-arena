"use client";

import { useEffect, useState } from "react";

const FALLBACK_URL = "https://arundidauli.github.io/ai-model-arena/";

const DEFAULT_TEXT = "AI fighters are clashing in the Model Arena — pick your side and battle to the K.O.";

type Platform = "x" | "facebook" | "whatsapp" | "linkedin" | "telegram";

export default function ShareButtons({ message }: { message?: string }) {
  const [nativeShare, setNativeShare] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setNativeShare(typeof navigator !== "undefined" && !!navigator.share);
  }, []);

  const url = typeof window !== "undefined" ? window.location.href : FALLBACK_URL;
  const text = message || DEFAULT_TEXT;
  const et = encodeURIComponent(text);
  const eu = encodeURIComponent(url);

  const links: { id: Platform; label: string; href: string }[] = [
    { id: "x", label: "X", href: `https://twitter.com/intent/tweet?text=${et}&url=${eu}` },
    { id: "facebook", label: "FB", href: `https://www.facebook.com/sharer/sharer.php?u=${eu}` },
    { id: "whatsapp", label: "WA", href: `https://wa.me/?text=${et}%20${eu}` },
    { id: "linkedin", label: "IN", href: `https://www.linkedin.com/sharing/share-offsite/?url=${eu}` },
    { id: "telegram", label: "TG", href: `https://t.me/share/url?url=${eu}&text=${et}` },
  ];

  async function share() {
    if (!navigator.share) return;
    try {
      await navigator.share({ title: "Model Arena", text, url });
    } catch {
      // user dismissed the share sheet
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copy this link:", url);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="share-row">
      <span className="share-label">SHARE</span>
      {nativeShare && (
        <button className="share-btn" onClick={share} title="Share">
          ↗
        </button>
      )}
      {links.map((l) => (
        <a
          key={l.id}
          className="share-btn"
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          title={`Share on ${l.label}`}
        >
          {l.label}
        </a>
      ))}
      <button
        className={"share-btn" + (copied ? " copied" : "")}
        onClick={copy}
        title="Copy link"
      >
        {copied ? "✓" : "⧉"}
      </button>
    </div>
  );
}
