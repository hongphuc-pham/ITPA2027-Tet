"use client";

import { useState } from "react";
import { AnimatePresence, motion, useAnimate } from "motion/react";
import { MAX_CARD, parseCardNumber } from "@/lib/tarot";
import { Icon } from "./Ornaments";

export function SearchBar({ onSubmit, onRandom }: { onSubmit: (n: number) => void; onRandom: () => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [scope, animate] = useAnimate<HTMLFormElement>();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parseCardNumber(value);
    if (!res.ok) {
      setError(res.error);
      animate(scope.current, { x: [0, -10, 9, -6, 4, 0] }, { duration: 0.4 });
      return;
    }
    setError(null);
    onSubmit(res.value);
    (document.activeElement as HTMLElement | null)?.blur(); // close mobile keyboard
  };

  return (
    <div className="w-full max-w-xl">
      <form ref={scope} onSubmit={submit} className="flex flex-col gap-2.5 sm:flex-row" noValidate>
        <label className="relative flex-1">
          <span className="sr-only">Nhập số lá bài từ 0 đến {MAX_CARD}</span>
          <Icon.search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-outline" />
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={2}
            value={value}
            onChange={(e) => {
              setValue(e.target.value.replace(/\D/g, ""));
              if (error) setError(null);
            }}
            placeholder={`Số lá bài 0–${MAX_CARD}`}
            aria-invalid={!!error}
            aria-describedby={error ? "search-error" : undefined}
            className="h-13 w-full rounded-full border border-outline-2 bg-night-2/85 pr-4 pl-12 font-mono text-lg tabular-nums text-on-night shadow-[inset_0_2px_6px_rgba(0,0,0,0.4)] backdrop-blur transition-colors duration-150 placeholder:font-body placeholder:text-[15px] placeholder:text-outline focus:border-gold focus:ring-2 focus:ring-gold/40 focus:outline-none aria-[invalid=true]:border-vermilion-soft"
          />
        </label>
        <div className="flex gap-2.5">
          <motion.button
            type="submit"
            whileTap={{ scale: 0.96 }}
            className="inline-flex h-13 flex-1 items-center justify-center gap-2 rounded-full border border-[#c4453a] bg-vermilion-2 px-4 whitespace-nowrap sm:px-6 font-body text-[15px] font-semibold text-white shadow-[0_6px_20px_-6px_rgba(168,40,29,0.9),inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors duration-150 hover:bg-vermilion focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-soft sm:flex-none"
          >
            <Icon.search className="size-[18px]" />
            Tra cứu
          </motion.button>
          <motion.button
            type="button"
            onClick={() => {
              setError(null);
              setValue("");
              onRandom();
            }}
            whileTap={{ scale: 0.96 }}
            className="inline-flex h-13 items-center justify-center gap-2 rounded-full border border-gold/60 bg-night-2/70 px-5 font-body text-[15px] font-semibold text-gold-soft backdrop-blur transition-colors duration-150 hover:bg-gold/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-soft"
            title="Xem ngẫu nhiên"
          >
            <Icon.shuffle className="size-[18px]" />
            <span>Ngẫu nhiên</span>
          </motion.button>
        </div>
      </form>
      <AnimatePresence>
        {error && (
          <motion.p
            id="search-error"
            role="alert"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mt-3 text-center font-body text-sm text-vermilion-soft"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
