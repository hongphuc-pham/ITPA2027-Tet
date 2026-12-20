"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { CARD_BACK, cardImage, preloadImage } from "@/lib/tarot";
import { Blossom, Icon } from "./Ornaments";

const BURST = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2 + (i % 2 ? 0.2 : 0);
  const dist = 150 + (i % 3) * 45;
  return { i, x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, kind: i % 3 };
});

export function CardStage({ card, onDraw }: { card: number | null; onDraw: () => void }) {
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [front, setFront] = useState<number | null>(null);
  const [burst, setBurst] = useState(0);
  const [busy, setBusy] = useState(false);
  const angle = useRef(0); // accumulated rotateY; odd multiples of 180 = face up
  const run = useRef(0);

  // Hover tilt (outer layer)
  const tiltX = useSpring(useMotionValue(0), { stiffness: 120, damping: 14 });
  const tiltY = useSpring(useMotionValue(0), { stiffness: 120, damping: 14 });

  useEffect(() => {
    const el = scope.current;
    if (!el) return;
    const id = ++run.current;
    const stale = () => id !== run.current;
    const k = reduce ? 0 : 1;
    const faceUp = () => Math.round(angle.current / 180) % 2 === 1;

    (async () => {
      setBusy(true);
      if (faceUp()) {
        angle.current += 180;
        await animate(el, { rotateY: angle.current, scale: 0.95 }, { duration: 0.45 * k, ease: [0.4, 0, 0.2, 1] });
        if (stale()) return;
      }
      if (card === null) {
        setBusy(false);
        return;
      }
      await preloadImage(cardImage(card));
      if (stale()) return;
      setFront(card);
      await animate(el, { y: -28, scale: 1.05, rotateZ: -3 }, { duration: 0.28 * k, ease: "easeOut" });
      if (stale()) return;
      angle.current += 180;
      await animate(
        el,
        { rotateY: angle.current, y: 0, scale: 1, rotateZ: 0 },
        { duration: 0.85 * k, ease: [0.22, 1, 0.36, 1] },
      );
      if (stale()) return;
      setBurst((b) => b + 1);
      setBusy(false);
    })();
  }, [card, animate, scope, reduce]);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 16);
    tiltX.set(-((e.clientY - r.top) / r.height - 0.5) * 16);
  };
  const resetTilt = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const revealed = card !== null && !busy;

  return (
    <div className="relative flex flex-col items-center">
      {/* Halo */}
      <motion.div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -z-10 size-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: "radial-gradient(closest-side, rgba(255,185,77,0.35), rgba(168,40,29,0.18) 58%, transparent)" }}
        animate={reduce ? undefined : { scale: [1, 1.08, 1], opacity: [0.75, 1, 0.75] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

      <div
        className="relative w-[min(72vw,320px)] [perspective:1400px]"
        onPointerMove={onPointerMove}
        onPointerLeave={resetTilt}
      >
        <motion.div style={{ rotateX: tiltX, rotateY: tiltY }} className="preserve-3d">
          {/* Idle bob */}
          <motion.div
            className="preserve-3d"
            animate={reduce ? undefined : { y: [0, -10, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* Flipper */}
            <div ref={scope} className="preserve-3d relative aspect-[848/1264]">
              {/* Back */}
              <div className="backface-hidden absolute inset-0 overflow-hidden rounded-xl shadow-[0_24px_60px_-12px_rgba(0,0,0,0.8)] ring-1 ring-gold/40">
                <img src={CARD_BACK} alt="" className="h-full w-full object-cover" draggable={false} />
              </div>
              {/* Front */}
              <div
                className="backface-hidden absolute inset-0 overflow-hidden rounded-xl shadow-[0_24px_60px_-12px_rgba(0,0,0,0.8)] ring-2 ring-gold/70"
                style={{ transform: "rotateY(180deg)" }}
              >
                {front !== null && (
                  <img
                    src={cardImage(front)}
                    alt={`Lá bài số ${front}`}
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                )}
                {/* Gloss sweep after reveal */}
                {!reduce && burst > 0 && (
                  <motion.div
                    key={burst}
                    aria-hidden="true"
                    className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent mix-blend-overlay"
                    initial={{ x: "-120%", skewX: -18 }}
                    animate={{ x: "260%" }}
                    transition={{ duration: 1.1, ease: "easeInOut" }}
                  />
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Tap-to-draw overlay while face down */}
        {card === null && (
          <button
            type="button"
            onClick={onDraw}
            className="group absolute inset-0 flex items-end justify-center rounded-xl pb-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-soft"
            aria-label="Rút một lá bài ngẫu nhiên"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-ink/30 bg-night/85 px-4 py-2 font-body text-[13px] font-semibold text-giay-diep shadow-lg backdrop-blur transition-transform duration-150 group-hover:scale-105">
              <Icon.sparkle className="size-3.5 text-gold-soft" />
              Chạm để rút một lá
            </span>
          </button>
        )}

        {/* Burst of blossoms + sparks on reveal */}
        <AnimatePresence>
          {!reduce && burst > 0 && (
            <div key={burst} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2">
              {BURST.map((p) => (
                <motion.div
                  key={p.i}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
                  animate={{ x: p.x, y: p.y, scale: [0.2, 1.1, 0.7], opacity: [1, 1, 0], rotate: p.i % 2 ? 160 : -160 }}
                  transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  {p.kind === 2 ? (
                    <Icon.sparkle className="size-4 text-gold-soft drop-shadow-[0_0_6px_rgba(255,185,77,0.9)]" />
                  ) : (
                    <Blossom petal={p.kind ? "#F4A6B4" : "#FFC673"} className="size-6" />
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Ground shadow */}
      <motion.div
        aria-hidden="true"
        className="mt-6 h-4 w-[55%] rounded-[50%] bg-black/50 blur-md"
        animate={reduce ? undefined : { scaleX: [1, 0.86, 1], opacity: [0.6, 0.4, 0.6] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      />
      <span className="sr-only" aria-live="polite">
        {revealed ? `Đã lật lá bài số ${card}` : ""}
      </span>
    </div>
  );
}
