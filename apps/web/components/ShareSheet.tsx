"use client";

import { useEffect, useState } from "react";
import { MAX_MESSAGE_CHARS, shareText, whatsappUrl } from "@bestwishes/shared";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";

const WHATSAPP_BUTTON = "btn w-full bg-[#25D366] text-night-950 hover:bg-[#34e374]";

interface Props {
  url: string;
  videoUrl: string;
  fromName: string;
  toName?: string | null;
  initialMessage?: string | null;
  /** Buyer only: keep the message, so the midnight reminder carries it too. */
  onSaveMessage?: (text: string) => void;
}

/**
 * What you can do with a finished video: send it on WhatsApp, download it, copy
 * its link or make a GIF of it.
 */
export function ShareSheet({ url, videoUrl, fromName, toName, initialMessage, onSaveMessage }: Props) {
  const [message, setMessage] = useState(initialMessage ?? "");
  const [copied, setCopied] = useState(false);

  const full = shareText({ message, fromName, toName, url });

  // Ready ahead of the tap: phones only open the share sheet straight after one.
  const [video, setVideo] = useState<File | null>(null);
  const [gif, setGif] = useState<File | "making" | "failed" | null>(null);
  useEffect(() => {
    let cancelled = false;
    setVideo(null);
    setGif(null);
    fetch(videoUrl)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((blob) => {
        const file = new File([blob], "happy-new-year.mp4", { type: "video/mp4" });
        // Touch devices only: a computer's share panel rarely offers WhatsApp.
        const phone = window.matchMedia("(pointer: coarse)").matches;
        if (!cancelled && phone && navigator.canShare?.({ files: [file] })) setVideo(file);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [videoUrl]);

  /** Sends the file itself, so it plays inside the chat. */
  async function send(file: File) {
    try {
      await navigator.share({ files: [file], text: full });
    } catch {
      /* user cancelled */
    }
  }

  async function makeGif() {
    setGif("making");
    try {
      const slug = url.split("/").pop();
      const res = await fetch(`/api/wishes/${slug}/gif?v=${encodeURIComponent(videoUrl.split("/").pop()!)}`);
      if (!res.ok) throw new Error(String(res.status));
      setGif(new File([await res.blob()], "happy-new-year.gif", { type: "image/gif" }));
    } catch {
      setGif("failed");
    }
  }

  function saveGif(file: File) {
    if (navigator.canShare?.({ files: [file] })) return void send(file);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex w-full flex-col gap-2">
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onBlur={() => onSaveMessage?.(message)}
        placeholder="Write your message…"
        maxLength={MAX_MESSAGE_CHARS}
        rows={2}
        aria-label="Message sent with the video"
        className="glass resize-none rounded-xl px-4 py-3 text-left text-base text-champagne placeholder:text-champagne/40 focus:border-gold-400/70 focus:outline-none"
      />
      {/* Phones attach the video itself, so it plays in the chat. Elsewhere WhatsApp only accepts a link. */}
      {video ? (
        <button type="button" onClick={() => send(video)} className={WHATSAPP_BUTTON}>
          <WhatsAppIcon className="h-5 w-5" />
          Send on WhatsApp
        </button>
      ) : (
        <a href={whatsappUrl(full)} target="_blank" rel="noopener noreferrer" className={WHATSAPP_BUTTON}>
          <WhatsAppIcon className="h-5 w-5" />
          Send on WhatsApp
        </a>
      )}
      <div className="grid grid-cols-2 gap-2">
        <a href={videoUrl} download="happy-new-year.mp4" className="btn btn-ghost whitespace-nowrap px-2 text-sm">
          ⬇ Download
        </a>
        <button type="button" onClick={copy} className="btn btn-ghost whitespace-nowrap px-2 text-sm">
          {copied ? "Copied ✓" : "🔗 Copy link"}
        </button>
      </div>
      {gif instanceof File ? (
        <button type="button" onClick={() => saveGif(gif)} className="btn btn-primary w-full">
          Send or save the GIF
        </button>
      ) : (
        <button type="button" onClick={makeGif} disabled={gif === "making"} className="btn btn-ghost w-full">
          {gif === "making" ? "Making your GIF…" : gif === "failed" ? "GIF failed, try again" : "Create a GIF"}
        </button>
      )}
    </div>
  );
}
