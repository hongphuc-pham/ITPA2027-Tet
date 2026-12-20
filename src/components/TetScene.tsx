"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { Blossom, Cloud } from "./Ornaments";
import { FRAME_IMAGE } from "@/lib/tarot";

/** Deterministic pseudo-random so server and client markup agree. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** One parallax plane: moves with pointer (depth px) and scroll (speed). */
function Layer({
  px,
  py,
  scroll,
  depth,
  speed,
  className,
  children,
}: {
  px: MotionValue<number>;
  py: MotionValue<number>;
  scroll: MotionValue<number>;
  depth: number;
  speed: number;
  className?: string;
  children: React.ReactNode;
}) {
  const x = useTransform(px, (v) => v * depth);
  const pointerY = useTransform(py, (v) => v * depth);
  const y = useTransform([pointerY, scroll], ([a, b]: number[]) => a - b * speed);
  return (
    <motion.div className={`absolute inset-0 will-change-transform ${className ?? ""}`} style={{ x, y }}>
      {children}
    </motion.div>
  );
}

const CLOUDS = [
  { left: "4%", top: "14%", w: 150, dur: 26, fill: "#C88A1E", accent: "#2A6952", o: 0.9 },
  { left: "76%", top: "9%", w: 190, dur: 32, fill: "#E9B44C", accent: "#A8281D", o: 0.85 },
  { left: "82%", top: "58%", w: 130, dur: 22, fill: "#94D4B8", accent: "#2A6952", o: 0.7 },
  { left: "-2%", top: "66%", w: 170, dur: 29, fill: "#E9B44C", accent: "#A8281D", o: 0.75 },
  { left: "42%", top: "86%", w: 120, dur: 24, fill: "#C88A1E", accent: "#2A6952", o: 0.5 },
];

export function TetScene() {
  const reduce = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, { stiffness: 40, damping: 18 });
  const py = useSpring(rawY, { stiffness: 40, damping: 18 });
  const { scrollY } = useScroll();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      rawX.set(e.clientX / window.innerWidth - 0.5);
      rawY.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, rawX, rawY]);

  const blossoms = useMemo(() => {
    const r = seeded(2027);
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: r() * 100,
      size: 14 + r() * 18,
      dur: 14 + r() * 14,
      delay: -r() * 28,
      drift: (r() - 0.5) * 160,
      spin: (r() > 0.5 ? 1 : -1) * (180 + r() * 360),
      mai: r() > 0.45,
      depth: r(),
    }));
  }, []);

  const sparkles = useMemo(() => {
    const r = seeded(88);
    return Array.from({ length: 14 }, (_, i) => ({
      id: i,
      left: r() * 100,
      top: 20 + r() * 75,
      size: 2 + r() * 3,
      dur: 7 + r() * 8,
      delay: -r() * 12,
    }));
  }, []);

  const animate = mounted && !reduce;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none">
      {/* L0 — ink night + vermilion/gold glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% 38%, rgba(168,40,29,0.38), rgba(200,138,30,0.08) 45%, transparent 70%), #1D100E",
        }}
      />

      {/* L1 — Đông Hồ Tết frame print (mai, đào, bánh chưng) */}
      <Layer px={px} py={py} scroll={scrollY} depth={-10} speed={0.04}>
        <div className="absolute -inset-8">
          <motion.img
            src={FRAME_IMAGE}
            alt=""
            className="h-full w-full object-cover"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 0.6, scale: 1 }}
            transition={{ duration: 1.6, ease: [0.2, 0, 0, 1] }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(29,16,14,0.55),rgba(29,16,14,0.15)_60%,rgba(29,16,14,0.7))]" />
        </div>
      </Layer>

      {/* L2 — drifting tường vân clouds */}
      <Layer px={px} py={py} scroll={scrollY} depth={-26} speed={0.12}>
        {CLOUDS.map((c, i) => (
          <motion.div
            key={i}
            className="absolute"
            style={{ left: c.left, top: c.top, width: c.w, opacity: c.o }}
            initial={{ opacity: 0, y: 20 }}
            animate={animate ? { opacity: c.o, y: 0, x: [0, 28, 0] } : { opacity: c.o, y: 0 }}
            transition={{
              opacity: { duration: 1.2, delay: 0.3 + i * 0.15 },
              y: { duration: 1.2, delay: 0.3 + i * 0.15 },
              x: { duration: c.dur, repeat: Infinity, ease: "easeInOut" },
            }}
          >
            <Cloud fill={c.fill} accent={c.accent} className="w-full drop-shadow-[0_6px_0_rgba(0,0,0,0.25)]" />
          </motion.div>
        ))}
      </Layer>

      {/* L3 — gold sparkles rising */}
      <Layer px={px} py={py} scroll={scrollY} depth={-40} speed={0.2}>
        {animate &&
          sparkles.map((s) => (
            <motion.span
              key={s.id}
              className="absolute rounded-full bg-gold-soft shadow-[0_0_8px_2px_rgba(255,185,77,0.6)]"
              style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size }}
              animate={{ y: [20, -140], opacity: [0, 0.9, 0], scale: [0.6, 1.1, 0.8] }}
              transition={{ duration: s.dur, delay: s.delay, repeat: Infinity, ease: "linear" }}
            />
          ))}
      </Layer>

      {/* L4 — falling hoa mai & hoa đào (foreground, deepest parallax) */}
      <Layer px={px} py={py} scroll={scrollY} depth={-60} speed={0}>
        {animate &&
          blossoms.map((b) => (
            <motion.div
              key={b.id}
              className="absolute top-0"
              style={{ left: `${b.left}%`, width: b.size, height: b.size, filter: b.depth < 0.3 ? "blur(1.5px)" : undefined }}
              initial={{ y: "-10vh" }}
              animate={{ y: "110vh", x: [0, b.drift, 0], rotate: b.spin, opacity: [0, 1, 1, 0] }}
              transition={{ duration: b.dur, delay: b.delay, repeat: Infinity, ease: "linear" }}
            >
              <Blossom
                petal={b.mai ? "#FFC673" : "#F4A6B4"}
                center={b.mai ? "#A8281D" : "#C88A1E"}
                className="h-full w-full"
              />
            </motion.div>
          ))}
      </Layer>

      {/* Vignette */}
      <div className="absolute inset-0 shadow-[inset_0_0_160px_40px_rgba(10,4,3,0.85)]" />
    </div>
  );
}
