"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import type { TarotCard } from "@/lib/tarot";
import { MAX_CARD, suitOf } from "@/lib/tarot";
import { Divider, Icon } from "./Ornaments";

const ASPECTS = [
  { key: "career", label: "Sự nghiệp", icon: Icon.work, tint: "text-vermilion-2" },
  { key: "love", label: "Tình duyên", icon: Icon.heart, tint: "text-[#b8325e]" },
  { key: "finance", label: "Tài lộc", icon: Icon.coin, tint: "text-[#8a5a00]" },
  { key: "health", label: "Sức khỏe", icon: Icon.leaf, tint: "text-jade" },
  { key: "mind", label: "Tâm trí", icon: Icon.mind, tint: "text-[#4b4a8a]" },
] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24, rotateX: -12, filter: "blur(4px)" },
  show: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: [0.2, 0, 0, 1] },
  },
};

export function Reading({ card }: { card: TarotCard }) {
  const reduce = useReducedMotion();
  const v = reduce ? { hidden: {}, show: {} } : item;

  return (
    <motion.section
      key={card.number}
      variants={container}
      initial="hidden"
      animate="show"
      exit={{ opacity: 0, y: 12, transition: { duration: 0.2 } }}
      className="flex flex-col gap-4 [perspective:1200px]"
      aria-label={`Luận giải lá bài số ${card.number}`}
    >
      {/* Title + overview */}
      <motion.article variants={v} className="paper woodcut-frame relative overflow-hidden rounded-xl p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex min-w-11 items-center justify-center rounded-md bg-vermilion-2 px-2.5 py-1 font-mono text-base font-semibold tabular-nums text-white shadow-[inset_0_-2px_0_rgba(0,0,0,0.25)]">
            {card.number}
          </span>
          <span className="font-mono text-xs tabular-nums text-paper-muted">
            {card.number} / {MAX_CARD}
          </span>
          <span className="ml-auto rounded-full border border-jade/40 bg-jade/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-jade uppercase">
            {suitOf(card.number)}
          </span>
        </div>
        <h2 className="mt-4 font-display text-[34px] leading-[38px] font-bold text-ink sm:text-[44px] sm:leading-[48px]">
          {card.title}
        </h2>
        <Divider className="my-4 text-gold" />
        <div className="flex items-center gap-2 text-vermilion-2">
          <Icon.sparkle className="size-4" />
          <h3 className="font-body text-sm font-semibold tracking-wide uppercase">Tổng quan</h3>
        </div>
        <p className="mt-2 font-body text-[15px] leading-[26px] text-ink/90">{card.overview}</p>
      </motion.article>

      {/* Five life aspects */}
      <div className="grid gap-3 sm:grid-cols-2">
        {ASPECTS.map((a, i) => {
          const I = a.icon;
          return (
            <motion.article
              key={a.key}
              variants={v}
              whileHover={reduce ? undefined : { y: -3 }}
              className={`paper rounded-lg border border-ink/15 p-5 shadow-[0_2px_0_rgba(38,24,22,0.12)] ${
                i === ASPECTS.length - 1 ? "sm:col-span-2" : ""
              }`}
            >
              <header className={`flex items-center gap-2 ${a.tint}`}>
                <span className="grid size-8 place-items-center rounded-full border border-current/30 bg-current/8">
                  <I className="size-[18px]" />
                </span>
                <h3 className="font-display text-[22px] leading-7 font-bold">{a.label}</h3>
              </header>
              <p className="mt-2 font-body text-sm leading-[22px] text-ink/85">{card[a.key]}</p>
            </motion.article>
          );
        })}
      </div>

      {/* Summary — "Lời nhắn đầu xuân" on a red Tết envelope */}
      <motion.article
        variants={v}
        className="relative overflow-hidden rounded-xl border-2 border-gold/80 bg-gradient-to-br from-vermilion-2 via-vermilion to-[#5c0805] p-6 text-giay-diep shadow-[0_18px_40px_-16px_rgba(134,12,8,0.9)] sm:p-7"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 size-40 rounded-full border-[10px] border-gold/25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-14 -left-8 size-36 rounded-full border-[6px] border-gold/15"
        />
        <header className="relative flex items-center gap-2 text-gold-soft">
          <Icon.scroll className="size-5" />
          <h3 className="font-display text-2xl font-bold">Lời nhắn đầu xuân</h3>
        </header>
        <p className="relative mt-3 font-body text-[15px] leading-[27px] text-giay-diep/95">{card.summary}</p>
      </motion.article>
    </motion.section>
  );
}
