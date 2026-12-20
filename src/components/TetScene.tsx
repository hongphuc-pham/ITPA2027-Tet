"use client";

import { useEffect, type CSSProperties, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { sceneImage } from "@/lib/tarot";

/** Sprite sizes in scene units (printed by `npm run scene`). */
const SPRITES = {
  mai: [459, 240],
  dao: [403, 244],
  "dao-small": [204, 257],
  "bird-left": [162, 156],
  "bird-right": [161, 157],
  "coin-greek": [116, 116],
  "coin-jade": [123, 124],
  "bamboo-left": [315, 295],
  "bamboo-right": [244, 359],
  "lantern-scroll-red": [49, 166],
  "lantern-chain": [39, 163],
  "lantern-scroll-gold": [53, 174],
  "lantern-diamond": [40, 187],
  "lantern-knot": [34, 144],
  lotus: [101, 260],
  "cloud-gold": [200, 216],
  cake: [278, 163],
  "banh-tet": [270, 192],
  "cloud-jade": [215, 76],
  "cloud-amber": [230, 55],
  scallop: [220, 94],
  wave: [298, 108],
} as const;
type SpriteName = keyof typeof SPRITES;

/** Length in scene units; --u scales with the viewport (see globals.css). */
const u = (n: number) => `calc(var(--u) * ${n})`;

/** Deterministic pseudo-random so server and client markup agree. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type View = { px: MotionValue<number>; py: MotionValue<number>; zoom: MotionValue<number> };

/**
 * One depth plane. `depth` (scene units) drives everything: near planes shift more with the
 * pointer/tilt and spread outwards more on scroll, as if the camera moved into the picture.
 * The plane bleeds past the viewport by its maximum shift so cut edges never show.
 */
function Layer({ view, depth, dim, children }: { view: View; depth: number; dim?: number; children: ReactNode }) {
  const x = useTransform(view.px, (v) => u(-v * depth));
  const y = useTransform(view.py, (v) => u(-v * depth * 0.6));
  const scale = useTransform(view.zoom, (v) => 1 + (v * depth) / 480);
  return (
    <motion.div
      className="absolute will-change-transform"
      style={{
        x,
        y,
        scale,
        inset: `${u(-depth * 0.3)} ${u(-depth * 0.5)}`,
        filter: dim ? `brightness(${dim})` : undefined,
      }}
    >
      {children}
    </motion.div>
  );
}

type Edge = "left" | "right" | "top" | "bottom";
const POP: Record<Edge, CSSProperties> = {
  left: { "--px": "-60%", transformOrigin: "0% 50%" } as CSSProperties,
  right: { "--px": "60%", transformOrigin: "100% 50%" } as CSSProperties,
  top: { "--py": "-70%", "--fold": "70deg", transformOrigin: "50% 0%" } as CSSProperties,
  bottom: { "--py": "45%", "--fold": "-80deg", transformOrigin: "50% 100%" } as CSSProperties,
};

interface PieceProps {
  name: SpriteName;
  /** Offsets from the plane's edges in scene units, or any CSS length. */
  at: { left?: number | string; right?: number | string; top?: number | string; bottom?: number | string };
  /** Edge the piece unfolds from on load. */
  from?: Edge;
  delay?: number;
  scale?: number;
  flip?: boolean;
  /** Idle motion: sway in degrees around `pivot`, or a free hover. */
  sway?: number;
  hover?: boolean;
  pivot?: string;
  dur?: number;
  /** Flat single-colour version of the sprite. */
  silhouette?: string;
  className?: string;
  children?: ReactNode;
}

function Piece(p: PieceProps) {
  const [w, h] = SPRITES[p.name];
  const k = p.scale ?? 1;
  const src = sceneImage(p.name);
  const pos = Object.fromEntries(Object.entries(p.at).map(([side, v]) => [side, typeof v === "number" ? u(v) : v]));
  const mask = `url("${src}") center / 100% 100% no-repeat`;
  return (
    <div className={`absolute ${p.className ?? ""}`} style={{ ...pos, width: u(w * k), height: u(h * k) }}>
      <div
        className={p.from ? "scene-pop size-full" : "size-full"}
        style={p.from && { ...POP[p.from], animationDelay: `${p.delay ?? 0}s` }}
      >
        <div
          className={`size-full ${p.hover ? "scene-hover" : p.sway ? "scene-sway" : ""}`}
          style={
            {
              "--sway": `${p.sway ?? 0}deg`,
              "--dur": `${p.dur ?? 7}s`,
              transformOrigin: p.pivot ?? "50% 100%",
            } as CSSProperties
          }
        >
          <div className="relative size-full" style={{ transform: p.flip ? "scaleX(-1)" : undefined }}>
            {p.silhouette ? (
              <div className="size-full" style={{ background: p.silhouette, mask, WebkitMask: mask }} />
            ) : (
              <img src={src} alt="" draggable={false} className="size-full max-w-none" />
            )}
            {p.children}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Full-width hill silhouette. */
function Ridge({ d, fill, height, delay }: { d: string; fill: string; height: number; delay: number }) {
  return (
    <div
      className="scene-pop absolute inset-x-0 bottom-0"
      style={{ height: u(height), ...POP.bottom, animationDelay: `${delay}s` }}
    >
      <svg viewBox="0 0 1600 300" preserveAspectRatio="none" className="size-full">
        <path d={d} fill={fill} />
      </svg>
    </div>
  );
}

const rand = seeded(2027);
const FLOWERS = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  kind: rand() > 0.45 ? "flower-mai" : "flower-dao",
  left: rand() * 100,
  size: 15 + rand() * 14,
  dur: 16 + rand() * 14,
  delay: -rand() * 30,
  drift: (rand() - 0.5) * 200,
  spin: (rand() > 0.5 ? 1 : -1) * (180 + rand() * 360),
}));
const EMBERS = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  left: rand() * 100,
  top: 25 + rand() * 65,
  size: 2 + rand() * 2.5,
  dur: 7 + rand() * 8,
  delay: -rand() * 12,
}));

/** Falling hoa mai / hoa đào. Near ones are larger and out of focus; phones get half as many. */
function Flowers({ near }: { near?: boolean }) {
  return FLOWERS.filter((f) => f.id % 4 === 0 === !!near).map((f) => (
    <img
      key={f.id}
      src={sceneImage(f.kind)}
      alt=""
      className={`scene-fall absolute top-0 ${f.id % 8 > 3 ? "max-sm:hidden" : ""} ${near ? "blur-[2px]" : ""}`}
      style={
        {
          left: `${f.left}%`,
          width: u(f.size * (near ? 2.1 : 1) + 6),
          "--dur": `${near ? f.dur * 0.65 : f.dur}s`,
          "--drift": u(f.drift),
          "--spin": `${f.spin}deg`,
          animationDelay: `${f.delay}s`,
        } as CSSProperties
      }
    />
  ));
}

/** Layered Đông Hồ pop-up scene, back to front. */
export function TetScene() {
  const reduce = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, { stiffness: 40, damping: 18 });
  const py = useSpring(rawY, { stiffness: 40, damping: 18 });
  const { scrollY } = useScroll();
  const zoom = useTransform(scrollY, (v) => (reduce ? 0 : Math.min(Math.max(v, 0) / 900, 1)));
  const view = { px, py, zoom };

  useEffect(() => {
    if (reduce) return;
    const clamp = (v: number) => Math.max(-0.5, Math.min(0.5, v));
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      rawX.set(e.clientX / window.innerWidth - 0.5);
      rawY.set(e.clientY / window.innerHeight - 0.5);
    };
    // Phones: tilt to look around, where the browser allows it without a prompt.
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      rawX.set(clamp(e.gamma / 50));
      rawY.set(clamp((e.beta - 45) / 60));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("deviceorientation", onTilt);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, [reduce, rawX, rawY]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none">
      {/* Night sky with a warm glow behind the card */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 60% at 50% 45%, rgba(168,40,29,0.42), rgba(200,138,30,0.1) 50%, transparent 75%), linear-gradient(#160a09, #1d100e 45%, #34150f)",
        }}
      />

      {/* 1: far hills */}
      <Layer view={view} depth={8}>
        <Ridge
          height={330}
          fill="#3d1812"
          delay={0}
          d="M0 300V150C120 60 190 40 290 110C380 170 430 190 520 150C640 90 700 120 800 170C900 215 980 160 1080 110C1200 50 1270 30 1380 90C1470 140 1530 120 1600 80V300Z"
        />
      </Layer>

      {/* 2: bamboo grove silhouettes and nearer hills */}
      <Layer view={view} depth={16}>
        <Piece name="bamboo-right" at={{ left: -70, bottom: 60 }} scale={1.5} flip silhouette="#4a1d15" from="bottom" delay={0.1} sway={0.8} dur={9} />
        <Piece name="bamboo-left" at={{ right: -90, bottom: 60 }} scale={1.6} flip silhouette="#4a1d15" from="bottom" delay={0.15} sway={0.8} dur={10} />
        <Piece name="bamboo-left" at={{ left: "24%", bottom: 40 }} scale={0.8} silhouette="#431a13" from="bottom" delay={0.2} sway={1} dur={8} className="max-md:hidden" />
        <Piece name="bamboo-right" at={{ right: "24%", bottom: 40 }} scale={0.75} silhouette="#431a13" from="bottom" delay={0.25} sway={1} dur={9} className="max-md:hidden" />
        <Ridge
          height={210}
          fill="#2c120e"
          delay={0.1}
          d="M0 300V70C130 40 240 90 360 150C480 205 600 190 720 160C860 125 960 190 1090 185C1230 180 1330 90 1440 60C1510 40 1560 50 1600 70V300Z"
        />
      </Layer>

      {/* 3: sky ornaments and side lotuses */}
      <Layer view={view} depth={24} dim={0.72}>
        <Piece name="scallop" at={{ left: `calc(50% - ${u(88)})`, top: 0 }} scale={0.8} from="top" delay={0.3} />
        <Piece name="cloud-amber" at={{ left: "24%", top: 0 }} flip from="top" delay={0.35} className="max-md:hidden" />
        <Piece name="cloud-amber" at={{ right: "24%", top: 0 }} from="top" delay={0.4} className="max-md:hidden" />
        <Piece name="coin-jade" at={{ left: 22, top: "33%" }} scale={0.9} from="left" delay={0.4} sway={5} pivot="50% 50%" dur={9} />
        <Piece name="coin-greek" at={{ left: 108, top: "40%" }} scale={0.72} from="left" delay={0.5} sway={6} pivot="50% 50%" dur={7} className="max-md:hidden" />
        <Piece name="coin-greek" at={{ right: 112, top: "32%" }} scale={0.9} from="right" delay={0.45} sway={5} pivot="50% 50%" dur={8} className="max-md:hidden" />
        <Piece name="coin-jade" at={{ right: 8, top: "35%" }} from="right" delay={0.5} sway={5} pivot="50% 50%" dur={10} />
        <Piece name="lotus" at={{ left: 0, bottom: 190 }} from="left" delay={0.45} />
        <Piece name="lotus" at={{ right: 0, bottom: 190 }} flip from="right" delay={0.5} />
      </Layer>

      {EMBERS.map((e) => (
        <span
          key={e.id}
          className="scene-ember absolute rounded-full bg-gold-soft"
          style={
            { left: `${e.left}%`, top: `${e.top}%`, width: e.size, height: e.size, "--dur": `${e.dur}s`, animationDelay: `${e.delay}s` } as CSSProperties
          }
        />
      ))}

      {/* 4: blossom branches and swallows */}
      <Layer view={view} depth={36}>
        <Piece name="cloud-jade" at={{ left: 0, top: 0 }} flip from="top" delay={0.4} />
        <Piece name="cloud-jade" at={{ right: 0, top: 0 }} from="top" delay={0.45} />
        <Piece name="mai" at={{ left: -8, top: 18 }} scale={0.95} from="left" delay={0.55} sway={1.2} pivot="0% 90%" dur={7} />
        <Piece name="dao" at={{ right: -8, top: 18 }} scale={0.98} from="right" delay={0.6} sway={1.2} pivot="100% 90%" dur={8} />
        <Piece name="bird-left" at={{ left: "17%", top: "36%" }} scale={0.85} from="left" delay={0.9} hover dur={5} className="max-md:hidden" />
        <Piece name="bird-right" at={{ right: "17%", top: "33%" }} scale={0.85} from="right" delay={1} hover dur={6} className="max-md:hidden" />
      </Layer>

      <Flowers />

      {/* 5: bamboo with hanging Tết charms */}
      <Layer view={view} depth={50}>
        <Piece name="dao-small" at={{ left: 40, bottom: 170 }} from="left" delay={0.6} sway={1.5} pivot="0% 100%" dur={6} className="max-md:hidden" />
        <Piece name="bamboo-left" at={{ left: 92, bottom: 128 }} from="bottom" delay={0.65} sway={1.3} pivot="25% 100%" dur={6}>
          <Piece name="lantern-scroll-red" at={{ left: 163, top: 95 }} sway={5} pivot="50% 0%" dur={3.2} />
          <Piece name="lantern-chain" at={{ left: 218, top: 94 }} sway={7} pivot="50% 0%" dur={2.7} />
        </Piece>
        <Piece name="bamboo-right" at={{ right: 82, bottom: 120 }} from="bottom" delay={0.7} sway={1.3} pivot="75% 100%" dur={7}>
          <Piece name="lantern-diamond" at={{ left: 13, top: 113 }} sway={7} pivot="50% 0%" dur={2.9} />
          <Piece name="lantern-scroll-gold" at={{ left: 56, top: 126 }} sway={5} pivot="50% 0%" dur={3.4} />
          <Piece name="lantern-knot" at={{ left: 157, top: 75 }} sway={5} pivot="50% 0%" dur={3} />
        </Piece>
      </Layer>

      {/* 6: printed clouds and waves along the ground */}
      <Layer view={view} depth={64}>
        <Piece name="wave" at={{ left: `calc(50% - ${u(149)})`, bottom: 0 }} from="bottom" delay={0.75} />
        <Piece name="cloud-gold" at={{ left: 0, bottom: 0 }} from="left" delay={0.75} />
        <Piece name="cloud-gold" at={{ right: 0, bottom: 0 }} flip from="right" delay={0.8} />
      </Layer>

      {/* 7: bánh chưng and bánh tét */}
      <Layer view={view} depth={84}>
        <Piece name="cake" at={{ left: 150, bottom: 26 }} from="bottom" delay={0.95} />
        <Piece name="banh-tet" at={{ right: 150, bottom: 26 }} from="bottom" delay={1.05} className="max-sm:hidden" />
      </Layer>

      {/* 8: out-of-focus leaves right in front of the camera */}
      <Layer view={view} depth={130}>
        <Flowers near />
        <div className="absolute inset-0 blur-[1.5px]">
          <Piece name="bamboo-right" at={{ left: -130, bottom: -235 }} scale={1.25} flip silhouette="#120807" from="bottom" delay={1.1} sway={2} dur={5} />
          <Piece name="bamboo-left" at={{ right: -170, bottom: -190 }} scale={1.2} flip silhouette="#120807" from="bottom" delay={1.2} sway={2} dur={6} />
        </div>
      </Layer>

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(10,4,3,0.5))]" />
    </div>
  );
}
