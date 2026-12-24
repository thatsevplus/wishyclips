"use client";

import { useRef, useState } from "react";

/**
 * Browsers only autoplay muted video, so the clip starts silent with a clear
 * button that turns the sound on and replays it from the start.
 */
export function SoundVideo({ src, className }: { src: string; className: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  function unmute() {
    const v = video.current;
    if (!v) return;
    v.muted = false;
    v.currentTime = 0;
    void v.play().catch(() => {});
  }

  return (
    <div className="relative mx-auto w-fit">
      <video
        ref={video}
        src={src}
        autoPlay
        loop
        muted
        playsInline
        controls
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        className={className}
      />
      {muted && (
        <button
          type="button"
          onClick={unmute}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-black/60 px-4 py-2 text-sm font-semibold text-white backdrop-blur"
        >
          🔊 Tap for sound
        </button>
      )}
    </div>
  );
}
