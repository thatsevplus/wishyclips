"use client";

import { useEffect, useRef, useState } from "react";
import { SCENE_LIST, type SceneKey } from "@bestwishes/video/scenes";
import { Builder, CART_STORAGE_KEY } from "./builder/Builder";
import { SceneTile } from "./builder/SceneCards";
import { SwipeRow } from "./SwipeRow";

export const OPEN_STUDIO_EVENT = "wishyclips:open-studio";

/**
 * Before "Try for free": only the scene gallery (less noise).
 * After: the builder fades in, with the tapped scene preselected.
 */
export function Studio() {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [scene, setScene] = useState<SceneKey | undefined>();
  const ref = useRef<HTMLElement>(null);

  function openStudio(s?: SceneKey) {
    if (s) setScene(s);
    if (open) return scrollIn();
    setLeaving(true);
    // Let the gallery fade out, then fade the builder in.
    setTimeout(() => {
      setOpen(true);
      setLeaving(false);
      scrollIn();
    }, 250);
  }

  function scrollIn() {
    requestAnimationFrame(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  useEffect(() => {
    // Returning visitors (saved cart, Stripe cancel, #create link) go straight in.
    const returning =
      !!localStorage.getItem(CART_STORAGE_KEY) ||
      window.location.hash === "#create" ||
      new URLSearchParams(window.location.search).has("order");
    if (returning) setOpen(true);

    const onOpen = () => openStudio();
    window.addEventListener(OPEN_STUDIO_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_STUDIO_EVENT, onOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <section id="create" ref={ref} className="w-full scroll-mt-4">
      {open ? (
        <div className="animate-fade-up">
          <Builder initialScene={scene} />
        </div>
      ) : (
        <div className={leaving ? "animate-fade-out" : ""}>
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">Pick your midnight</h2>
              <p className="mt-1 text-sm text-champagne/60">5 scenes, all with fireworks. Tap one to start.</p>
            </div>
          </div>
          <SwipeRow className="-mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {SCENE_LIST.map((s) => (
              <SceneTile key={s.key} scene={s} size="lg" onClick={() => openStudio(s.key)} />
            ))}
          </SwipeRow>
        </div>
      )}
    </section>
  );
}
