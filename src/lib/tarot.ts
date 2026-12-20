import raw from "@/data/tarot.json";

export type TarotCard = {
  number: number;
  name: string;
  title: string;
  overview: string;
  career: string;
  love: string;
  finance: string;
  health: string;
  mind: string;
  summary: string;
};

type RawCard = Omit<TarotCard, "number">;

export const CARD_COUNT = 78;
export const MAX_CARD = CARD_COUNT - 1;

export const CARDS: TarotCard[] = Object.entries(raw as Record<string, RawCard>)
  .map(([key, c]) => ({ ...c, number: Number(key) }))
  .sort((a, b) => a.number - b.number);

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const cardImage = (n: number) => `${BASE}/cards/${String(n).padStart(2, "0")}.webp`;
export const CARD_BACK = `${BASE}/cards/back.webp`;
export const FRAME_IMAGE = `${BASE}/images/tet-frame.webp`;

export function suitOf(n: number): string {
  if (n <= 21) return "Ẩn Chính · Major Arcana";
  if (n <= 35) return "Bộ Gậy · Wands";
  if (n <= 49) return "Bộ Kiếm · Swords";
  if (n <= 63) return "Bộ Cốc · Cups";
  return "Bộ Tiền · Pentacles";
}

/** Parses user input; returns a card number or an error message in Vietnamese. */
export function parseCardNumber(input: string): { ok: true; value: number } | { ok: false; error: string } {
  const trimmed = input.trim();
  if (trimmed === "") return { ok: false, error: "Hãy nhập một số từ 0 đến 77." };
  if (!/^\d+$/.test(trimmed)) return { ok: false, error: "Chỉ nhập chữ số, ví dụ 0, 19 hoặc 62." };
  const value = Number(trimmed);
  if (value > MAX_CARD) return { ok: false, error: `Bộ bài chỉ có 78 lá — số từ 0 đến ${MAX_CARD}.` };
  return { ok: true, value };
}

export function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
    img.decode?.().then(() => resolve(), () => resolve());
  });
}
