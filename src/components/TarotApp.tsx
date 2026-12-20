"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CARDS, MAX_CARD, cardImage, preloadImage } from "@/lib/tarot";
import { TetScene } from "./TetScene";
import { CardStage } from "./CardStage";
import { SearchBar } from "./SearchBar";
import { Reading } from "./Reading";
import { Divider, Icon, SealTet } from "./Ornaments";

function readCardFromUrl(): number | null {
  const v = new URLSearchParams(window.location.search).get("card");
  if (v === null || !/^\d{1,2}$/.test(v)) return null;
  const n = Number(v);
  return n <= MAX_CARD ? n : null;
}

export function TarotApp() {
  const reduce = useReducedMotion();
  const [card, setCard] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const select = useCallback(
    (n: number, scroll = true) => {
      setCard(n);
      const url = new URL(window.location.href);
      url.searchParams.set("card", String(n));
      window.history.replaceState(null, "", url);
      // Warm neighbours so prev/next flips feel instant
      [n - 1, n + 1].filter((x) => x >= 0 && x <= MAX_CARD).forEach((x) => preloadImage(cardImage(x)));
      if (scroll && stageRef.current && window.innerWidth < 1024) {
        stageRef.current.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
    },
    [reduce],
  );

  const random = useCallback(() => {
    let n = Math.floor(Math.random() * (MAX_CARD + 1));
    if (n === card) n = (n + 1 + Math.floor(Math.random() * MAX_CARD)) % (MAX_CARD + 1);
    select(n);
  }, [card, select]);

  const step = useCallback(
    (d: number) => {
      if (card === null) return;
      select((card + d + MAX_CARD + 1) % (MAX_CARD + 1), false);
    },
    [card, select],
  );

  // Deep link ?card=N
  useEffect(() => {
    const n = readCardFromUrl();
    if (n !== null) select(n, false);
  }, [select]);

  // ← / → to browse when not typing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: ignore */
    }
  };

  const data = card !== null ? CARDS[card] : null;

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 28, filter: "blur(6px)" },
          animate: { opacity: 1, y: 0, filter: "blur(0px)" },
          transition: { duration: 0.9, delay, ease: [0.2, 0, 0, 1] as const },
        };

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <TetScene />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-[1120px] flex-col px-4 sm:px-6">
        {/* Hero */}
        <header className="flex flex-col items-center pt-12 pb-8 text-center sm:pt-16">
          <motion.div {...rise(0.1)}>
            <motion.div
              animate={reduce ? undefined : { rotate: [-4, 4, -4] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <SealTet className="size-14 drop-shadow-[0_6px_14px_rgba(168,40,29,0.6)]" />
            </motion.div>
          </motion.div>
          <motion.p
            {...rise(0.2)}
            className="mt-5 font-body text-xs font-semibold tracking-[0.3em] text-gold-soft uppercase"
          >
            Tết Đông Hồ Tarot · Bộ 78 lá bài Dê
          </motion.p>
          <motion.h1
            {...rise(0.3)}
            className="mt-3 font-display text-[40px] leading-[44px] font-bold text-balance text-on-night sm:text-[64px] sm:leading-[68px]"
          >
            Tra Cứu Lá Bài{" "}
            <span className="bg-gradient-to-r from-gold-soft via-[#ffd98a] to-gold bg-clip-text text-transparent">
              Tết
            </span>
          </motion.h1>
          <motion.div {...rise(0.4)}>
            <Divider className="mt-4 text-gold" />
          </motion.div>
          <motion.p
            {...rise(0.45)}
            className="mt-4 max-w-md font-body text-[15px] leading-[26px] text-pretty text-on-night-2"
          >
            Nhập số lá bài từ 0 đến 77 để lật bài và đón nhận thông điệp tích cực cho năm mới.
          </motion.p>
          <motion.div {...rise(0.55)} className="mt-7 flex w-full justify-center">
            <SearchBar onSubmit={(n) => select(n)} onRandom={random} />
          </motion.div>
        </header>

        {/* Stage + reading */}
        <main
          ref={stageRef}
          className={`grid flex-1 scroll-mt-4 gap-10 pb-16 lg:items-start lg:gap-14 ${
            data ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : "justify-items-center"
          }`}
        >
          <motion.div {...rise(0.65)} className="flex flex-col items-center gap-6 lg:sticky lg:top-8">
            <CardStage card={card} onDraw={random} />

            <AnimatePresence>
              {data && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2"
                >
                  <NavBtn label="Lá trước" onClick={() => step(-1)}>
                    <Icon.left className="size-5" />
                  </NavBtn>
                  <span className="min-w-20 rounded-full border border-outline-2 bg-night-2/80 px-4 py-2 text-center font-mono text-sm tabular-nums text-on-night backdrop-blur">
                    {card} / {MAX_CARD}
                  </span>
                  <NavBtn label="Lá sau" onClick={() => step(1)}>
                    <Icon.right className="size-5" />
                  </NavBtn>
                  <NavBtn label={copied ? "Đã sao chép liên kết" : "Sao chép liên kết"} onClick={share}>
                    {copied ? <Icon.check className="size-5 text-jade-soft" /> : <Icon.link className="size-5" />}
                  </NavBtn>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <AnimatePresence mode="wait">{data && <Reading key={data.number} card={data} />}</AnimatePresence>
        </main>

        <footer className="border-t border-outline-2/70 py-6 text-center">
          <p className="font-display text-lg font-semibold text-on-night">
            Chúc bạn một năm mới bình an, sáng trong và rực rỡ
          </p>
          <p className="mt-1 font-body text-xs text-outline">
            Mọi thông điệp đều mang tinh thần tích cực và truyền cảm hứng đầu xuân
          </p>
        </footer>
      </div>
    </div>
  );
}

function NavBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.9 }}
      whileHover={{ y: -2 }}
      aria-label={label}
      title={label}
      className="grid size-10 place-items-center rounded-full border border-outline-2 bg-night-2/80 text-on-night-2 backdrop-blur transition-colors duration-150 hover:border-gold hover:text-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-soft"
    >
      {children}
    </motion.button>
  );
}
