// Cuts the Đông Hồ frame print into transparent sprites for the layered background.
// Usage: npm run scene   (needs materials/; output in public/scene is committed)
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const SRC = "materials/stitch_vietnamese_goat_healing_tarot/t_t_ng_h_tarot_trang_ch/images/image_1.png";
const BANH_TET = "public/scene/banh-tet.jpeg";
const OUT = "public/scene";
const INK = [20, 9, 8];
const THRESHOLD = 52; // brighter than this = printed ink, darker = night background
const OUTLINE = 2; // px of dark woodcut outline kept around each motif
const UPSCALE = 2;

// Polygons were traced on 2x zooms of the four corners; these map them back to source px.
const zoom = (ox, oy) => (...pts) => pts.map(([x, y]) => [ox + x / 2, oy + y / 2]);
const TL = zoom(60, 60);
const BL = zoom(60, 370);
const TR = zoom(1080, 60);
const BR = zoom(1080, 370);
const circle = (cx, cy, r) => Array.from({ length: 48 }, (_, i) => [cx + r * Math.cos((i * Math.PI) / 24), cy + r * Math.sin((i * Math.PI) / 24)]);
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

const SPRITES = {
  mai: { poly: TL([28,500],[28,385],[60,280],[88,190],[92,140],[195,135],[228,100],[270,85],[286,72],[288,36],[332,36],[400,85],[560,40],[690,40],[800,45],[930,130],[930,180],[830,200],[780,350],[700,365],[560,390],[510,412],[440,400],[402,398],[406,428],[378,466],[345,498],[300,500],[255,455],[230,440],[160,425],[100,450]) },
  dao: { poly: TR([110,210],[108,140],[155,115],[205,175],[212,120],[280,108],[320,150],[285,62],[310,20],[380,72],[420,32],[475,38],[470,100],[522,112],[530,72],[560,70],[592,103],[628,103],[628,140],[650,128],[688,118],[705,142],[740,150],[770,172],[830,190],[826,245],[856,232],[862,300],[888,330],[882,375],[850,385],[897,440],[897,492],[850,452],[780,418],[718,420],[715,445],[700,475],[640,475],[606,440],[606,400],[545,402],[500,415],[455,440],[430,478],[405,470],[385,430],[410,385],[370,385],[355,345],[280,375],[235,335],[240,290],[290,290],[190,262],[188,225],[225,215],[180,190]) },
  "dao-small": { poly: BL([150,545],[138,500],[160,425],[195,345],[215,330],[208,270],[222,160],[300,152],[345,147],[405,108],[415,62],[460,48],[530,65],[528,102],[460,165],[420,165],[370,175],[300,250],[322,290],[310,345],[292,352],[302,400],[292,468],[222,490],[170,540]) },
  "bird-left": { poly: TL([528,480],[595,408],[650,480],[682,372],[772,480],[836,500],[832,525],[770,610],[570,668],[558,650],[640,560],[528,520]) },
  "bird-right": { poly: TR([92,500],[150,505],[160,440],[230,370],[242,510],[300,480],[310,408],[332,410],[332,480],[397,505],[397,522],[300,540],[362,668],[200,625],[92,525]) },
  "coin-greek": { poly: circle(1349.5, 324, 53.5), hollow: [1349.5, 324, 24], mend: [1349, 324, [[1366, 344], [1410, 344], [1410, 385], [1366, 385]]] },
  "coin-jade": { poly: circle(1471, 340, 57.5), hollow: [1471, 340, 30], mend: [1470.5, 340, [[1475, 366], [1535, 350], [1535, 400], [1475, 400]]] },
  "bamboo-left": {
    poly: BL([370,668],[352,605],[285,605],[232,582],[232,482],[330,505],[308,420],[335,375],[358,360],[322,275],[370,245],[430,215],[500,235],[478,150],[560,150],[590,95],[700,145],[692,170],[700,185],[750,150],[842,133],[846,160],[735,195],[797,205],[777,264],[740,264],[740,318],[655,312],[655,272],[612,285],[545,345],[545,420],[556,435],[585,508],[585,530],[556,582],[530,575],[450,612],[428,650],[380,668]),
    minus: [BL([594,286],[604,286],[640,330],[560,330]), BL([695,278],[703,278],[703,330],[695,330])],
  },
  "bamboo-right": {
    poly: BR([300,135],[365,118],[365,85],[395,30],[540,22],[600,80],[602,35],[640,60],[640,22],[583,-48],[645,-8],[650,-55],[668,-20],[676,0],[678,60],[690,60],[692,20],[712,35],[742,20],[757,75],[757,92],[700,115],[715,380],[720,470],[720,575],[695,600],[685,645],[660,645],[600,590],[548,582],[495,535],[520,460],[503,410],[505,360],[530,325],[500,262],[440,215],[402,200],[390,262],[365,250],[362,205],[300,228]),
    minus: [BR([412,240],[502,240],[502,420],[480,525],[412,525]), BR([612,138],[668,138],[666,265],[662,365],[632,365],[612,260]), BR([455,194],[463,194],[463,240],[455,240]), BR([353,168],[360,168],[360,230],[353,230])],
  },
  "lantern-scroll-red": { poly: BL([594,284],[604,284],[604,315],[640,340],[640,492],[612,500],[612,600],[578,600],[586,500],[558,492],[558,340],[594,315]) },
  "lantern-chain": { poly: BL([694,282],[703,282],[703,326],[730,335],[730,480],[717,592],[682,592],[668,480],[668,335],[694,326]) },
  "lantern-scroll-gold": { poly: BR([454,196],[464,196],[464,235],[502,262],[502,420],[480,527],[440,527],[412,420],[412,262],[454,235]) },
  "lantern-diamond": { poly: BR([352,170],[360,170],[360,258],[390,285],[390,400],[375,527],[340,527],[326,400],[326,285],[352,258]) },
  "lantern-knot": { poly: BR([636,95],[644,95],[644,138],[666,145],[666,265],[660,365],[632,365],[614,265],[614,145],[636,138]) },
  lotus: { poly: BL([28,2],[75,18],[102,60],[102,88],[170,88],[214,158],[192,225],[190,300],[176,350],[155,382],[145,430],[95,430],[85,455],[112,505],[28,400]) },
  "cloud-gold": { poly: BL([28,503],[75,498],[130,518],[150,560],[208,563],[242,640],[357,656],[345,690],[340,715],[320,770],[325,800],[380,882],[412,913],[28,913]) },
  "cake": { poly: BL([340,685],[440,640],[545,603],[745,685],[745,750],[765,760],[820,703],[864,730],[864,790],[815,800],[800,840],[768,880],[718,912],[450,912],[385,878],[325,795],[326,774],[342,785]) },
  "cloud-jade": { poly: TR([485,22],[897,22],[897,158],[770,145],[760,112],[700,98],[675,62],[615,52]) },
  "cloud-amber": { poly: rect(970, 71, 1192, 118) },
  scallop: { poly: rect(694, 71, 906, 157) },
  wave: { poly: [[655,726],[945,726],[945,765],[912,797],[892,826],[708,826],[690,797],[655,765]] },
  "flower-mai": { poly: circle(318.5, 135, 37) },
  "flower-dao": { poly: circle(193.5, 518.5, 27) },
};

const { data: src, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;

const inside = (poly, x, y) => {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};

/** Flips every 4-connected blob of `value` smaller than `min` px. */
function flipSmall(mask, w, h, value, min) {
  const seen = new Uint8Array(w * h);
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || mask[s] !== value) continue;
    const blob = [s];
    seen[s] = 1;
    for (let q = 0; q < blob.length; q++) {
      const p = blob[q];
      const x = p % w;
      for (const n of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) {
        if (n >= 0 && n < w * h && !seen[n] && mask[n] === value) {
          seen[n] = 1;
          blob.push(n);
        }
      }
    }
    if (blob.length < min) for (const p of blob) mask[p] = 1 - value;
  }
}

await mkdir(OUT, { recursive: true });
const manifest = {};
for (const [name, { poly, minus = [], hollow, mend }] of Object.entries(SPRITES)) {
  const PAD = OUTLINE + 2;
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  const x0 = Math.floor(Math.min(...xs)) - PAD;
  const y0 = Math.floor(Math.min(...ys)) - PAD;
  const w = Math.ceil(Math.max(...xs)) + PAD - x0;
  const h = Math.ceil(Math.max(...ys)) + PAD - y0;

  const rgb = Buffer.alloc(w * h * 3);
  const ink = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sx = x + x0;
      let sy = y + y0;
      const p = y * w + x;
      let use = inside(poly, sx + 0.5, sy + 0.5) && !minus.some((m) => inside(m, sx + 0.5, sy + 0.5));
      if (hollow && Math.hypot(sx - hollow[0], sy - hollow[1]) < hollow[2]) use = false;
      // Coins are point-symmetric: borrow the opposite side where another motif overlaps.
      if (mend && inside(mend[2], sx, sy)) {
        sx = Math.round(2 * mend[0] - sx);
        sy = Math.round(2 * mend[1] - sy);
      }
      const i = (sy * W + sx) * 3;
      const c = use ? [src[i], src[i + 1], src[i + 2]] : INK;
      rgb.set(c, p * 3);
      ink[p] = use && Math.max(...c) > THRESHOLD ? 1 : 0;
    }
  }
  flipSmall(ink, w, h, 1, 14); // paper dust

  const alpha = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!ink[y * w + x]) continue;
      for (let dy = -OUTLINE; dy <= OUTLINE; dy++)
        for (let dx = -OUTLINE; dx <= OUTLINE; dx++)
          if (dx * dx + dy * dy <= OUTLINE * OUTLINE + 1 && y + dy >= 0 && y + dy < h && x + dx >= 0 && x + dx < w)
            alpha[(y + dy) * w + x + dx] = 1;
    }
  flipSmall(alpha, w, h, 1, 130); // crumbs cut off from neighbouring motifs
  flipSmall(alpha, w, h, 0, 60); // ink-line gaps inside petals, leaves, scrolls

  const size = { width: w * UPSCALE, height: h * UPSCALE, kernel: "cubic" };
  const a = await sharp(Buffer.from(alpha.map((v) => v * 255)), { raw: { width: w, height: h, channels: 1 } })
    .resize({ ...size, fit: "fill" })
    .blur(1)
    .extractChannel(0)
    .raw()
    .toBuffer();
  await sharp(rgb, { raw: { width: w, height: h, channels: 3 } })
    .resize({ ...size, fit: "fill" })
    .joinChannel(a, { raw: { width: size.width, height: size.height, channels: 1 } })
    .webp({ quality: 78, alphaQuality: 85, effort: 6 })
    .toFile(`${OUT}/${name}.webp`);
  manifest[name] = [w, h];
}
// Bánh tét comes as its own picture on a plain night background: keep the one big motif, holes filled.
{
  const WIDTH = 270; // scene units
  const GROW = 6; // px of woodcut outline kept, at the picture's own resolution
  const { data, info: pic } = await sharp(BANH_TET).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = pic;
  const ink = new Uint8Array(w * h);
  for (let p = 0; p < w * h; p++) ink[p] = Math.max(data[p * 3], data[p * 3 + 1], data[p * 3 + 2]) > THRESHOLD ? 1 : 0;
  flipSmall(ink, w, h, 1, 40);
  const alpha = new Uint8Array(w * h);
  let [x0, y0, x1, y1] = [w, h, 0, 0];
  for (let y = GROW; y < h - GROW; y++)
    for (let x = GROW; x < w - GROW; x++) {
      if (!ink[y * w + x]) continue;
      for (let dy = -GROW; dy <= GROW; dy++)
        for (let dx = -GROW; dx <= GROW; dx++) if (dx * dx + dy * dy <= GROW * GROW) alpha[(y + dy) * w + x + dx] = 1;
      x0 = Math.min(x0, x - GROW);
      y0 = Math.min(y0, y - GROW);
      x1 = Math.max(x1, x + GROW);
      y1 = Math.max(y1, y + GROW);
    }
  flipSmall(alpha, w, h, 0, (w * h) / 10); // everything but the surrounding night
  const a = await sharp(Buffer.from(alpha.map((v) => v * 255)), { raw: { width: w, height: h, channels: 1 } })
    .blur(1)
    .extractChannel(0)
    .raw()
    .toBuffer();
  const cut = await sharp(data, { raw: { width: w, height: h, channels: 3 } })
    .joinChannel(a, { raw: { width: w, height: h, channels: 1 } })
    .png()
    .toBuffer();
  const box = { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
  const height = Math.round((WIDTH * box.height) / box.width);
  await sharp(cut)
    .extract(box)
    .resize(WIDTH * UPSCALE, height * UPSCALE, { fit: "fill" })
    .webp({ quality: 78, alphaQuality: 85, effort: 6 })
    .toFile(`${OUT}/banh-tet.webp`);
  manifest["banh-tet"] = [WIDTH, height];
}
console.log("Sprite sizes in source px (mirror in SPRITES, src/components/TetScene.tsx):");
console.log(JSON.stringify(manifest));
