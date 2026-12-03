// DumpDay layout engine.
// Every layout returns tiles as fractions of the canvas (x, y, w, h in 0..1)
// plus an optional rotation in degrees. The same geometry drives both the
// on-screen editor (absolute-positioned divs) and the canvas export, so
// what you see is what you download.

export interface Tile {
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
}

export interface LayoutDef {
  id: string;
  name: string;
  blurb: string;
  pro: boolean;
  /** Real tile image under /wix/layouts/. */
  img: string;
}

export const LAYOUTS: LayoutDef[] = [
  { id: "clean-grid", name: "Clean Grid", blurb: "Even, tidy grid", pro: false, img: "/wix/layouts/clean-grid.jpg" },
  { id: "big-small", name: "Big + Small", blurb: "One hero photo, the rest small", pro: false, img: "/wix/layouts/big-small.jpg" },
  { id: "magazine", name: "Magazine Cover", blurb: "Big cover shot on top", pro: false, img: "/wix/layouts/magazine-cover.jpg" },
  { id: "film-strip", name: "Film Strip", blurb: "One long horizontal strip", pro: false, img: "/wix/layouts/film-strip.jpg" },
  { id: "scrapbook", name: "Scrapbook Chaos", blurb: "Tilted, overlapping, playful", pro: true, img: "/wix/layouts/scrapbook-chaos.jpg" },
  { id: "polaroid", name: "Polaroid Pile", blurb: "White frames, stacked at angles", pro: true, img: "/wix/layouts/polaroid-pile.jpg" },
  { id: "dump-wall", name: "Photo Dump Wall", blurb: "Masonry-style wall of photos", pro: false, img: "/wix/layouts/photo-dump-wall.jpg" },
  { id: "sticker-bomb", name: "Y2K Sticker Bomb", blurb: "Random sizes, sticker energy", pro: true, img: "/wix/layouts/y2k-sticker-bomb.jpg" },
  { id: "mosaic-50", name: "50-Photo Mosaic", blurb: "Dense mosaic for big dumps", pro: true, img: "/wix/layouts/50-photo-mosaic.jpg" },
  { id: "wall-100", name: "100-Photo Wall", blurb: "The full 100-photo wall", pro: true, img: "/wix/layouts/100-photo-wall.jpg" },
  { id: "heart", name: "Heart Shape", blurb: "Photos arranged in a heart", pro: true, img: "/wix/layouts/heart-shape.jpg" },
  { id: "year-recap", name: "Year Recap Grid", blurb: "12 moments, one year", pro: true, img: "/wix/layouts/year-recap-grid.jpg" },
];

/**
 * Extra chrome a layout draws around its photos — the same spec drives the
 * on-screen editor preview and the canvas PNG export.
 *
 * - magazine: a newspaper cover — "DumpDay" masthead band at the top, one
 *   hero photo, a headline band, then the remaining photos in a row/grid.
 * - film: black film strips — each row of photos sits inside a black band
 *   with white sprocket holes along its top and bottom edges.
 * - sticker: photos get thick white sticker borders, tilts and star badges
 *   on a pink-purple-orange gradient background.
 */
export type LayoutChrome =
  | { kind: "none" }
  | {
      kind: "magazine";
      mastheadH: number;
      heroY: number;
      heroH: number;
      headlineY: number;
      headlineH: number;
      photosY: number;
    }
  | { kind: "film"; rows: number; holeH: number }
  | { kind: "sticker" }
  | { kind: "heart" };

export function getLayoutChrome(layoutId: string, count: number): LayoutChrome {
  switch (layoutId) {
    case "magazine":
      return {
        kind: "magazine",
        mastheadH: 0.1,
        heroY: 0.1,
        heroH: 0.46,
        headlineY: 0.56,
        headlineH: 0.09,
        photosY: 0.65,
      };
    case "film-strip": {
      const rows = count <= 8 ? 1 : count <= 24 ? 2 : 3;
      return { kind: "film", rows, holeH: 0.028 };
    }
    case "sticker-bomb":
      return { kind: "sticker" };
    case "heart":
      return { kind: "heart" };
    default:
      return { kind: "none" };
  }
}

export const SIZES = [
  { id: "post-1-1", name: "Post 1:1", ratio: 1, w: 1080, h: 1080 },
  { id: "post-4-5", name: "Post 4:5", ratio: 4 / 5, w: 1080, h: 1350 },
  { id: "story-9-16", name: "Story / Reel 9:16", ratio: 9 / 16, w: 1080, h: 1920 },
  { id: "landscape-16-9", name: "Landscape 16:9", ratio: 16 / 9, w: 1920, h: 1080 },
  { id: "wallpaper", name: "Wallpaper 9:19.5", ratio: 9 / 19.5, w: 1080, h: 2340 },
  { id: "poster", name: "Poster A4", ratio: 1 / 1.414, w: 1240, h: 1754 },
] as const;

export type SizeId = (typeof SIZES)[number]["id"];

export function getSize(id: string) {
  return SIZES.find((s) => s.id === id) ?? SIZES[0];
}

/** Deterministic seeded random so shuffle is repeatable per seed. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gridTiles(n: number, cols: number, aspect: number): Tile[] {
  const rows = Math.ceil(n / cols);
  const tiles: Tile[] = [];
  for (let i = 0; i < n; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const lastRowCount = n - (rows - 1) * cols;
    const rowCols = row === rows - 1 ? lastRowCount : cols;
    // Centre a short last row.
    const xOff = row === rows - 1 ? ((cols - rowCols) / 2) * (1 / cols) : 0;
    tiles.push({
      x: xOff + col / cols,
      y: row / rows,
      w: 1 / cols,
      h: 1 / rows,
      rot: 0,
    });
  }
  void aspect;
  return tiles;
}

function heartInside(nx: number, ny: number): boolean {
  // Heart as two round lobes on top + a tapering point below.
  // The old implicit heart curve filled almost the whole top of the
  // canvas, so the first photos all landed in a tiny strip at the top
  // and the rest of the collage was blank white.
  for (const cx of [0.3, 0.7]) {
    if ((nx - cx) ** 2 + (ny - 0.27) ** 2 <= 0.23 ** 2) return true;
  }
  if (ny >= 0.27 && ny <= 0.45 && nx >= 0.12 && nx <= 0.88) return true;
  if (ny >= 0.35 && ny <= 0.95) {
    const half = 0.38 * ((0.95 - ny) / (0.95 - 0.35));
    if (Math.abs(nx - 0.5) <= half) return true;
  }
  return false;
}

export function buildTiles(
  layoutId: string,
  count: number,
  aspect: number,
  seed: number
): Tile[] {
  const n = Math.max(1, count);
  const rand = mulberry32(seed);

  switch (layoutId) {
    case "clean-grid": {
      const cols = Math.max(2, Math.round(Math.sqrt(n * aspect)));
      return gridTiles(n, cols, aspect);
    }
    case "big-small": {
      if (n === 1) return [{ x: 0, y: 0, w: 1, h: 1, rot: 0 }];
      const tiles: Tile[] = [{ x: 0, y: 0, w: 0.62, h: 0.62, rot: 0 }];
      const rest = gridTiles(n - 1, 3, aspect).map((t) => {
        // Pack the rest into the right column and bottom row.
        return t;
      });
      // Simple approach: right strip + bottom strip.
      const rightCount = Math.ceil((n - 1) / 2);
      const bottomCount = n - 1 - rightCount;
      const right = gridTiles(rightCount, 1, aspect).map((t) => ({
        x: 0.62,
        y: t.y * 0.62,
        w: 0.38,
        h: t.h * 0.62,
        rot: 0,
      }));
      const bottom = gridTiles(Math.max(1, bottomCount), Math.max(1, bottomCount), aspect).map(
        (t) => ({ x: t.x * 0.62, y: 0.62 + t.y * 0.38, w: t.w * 0.62, h: t.h * 0.38, rot: 0 })
      );
      void rest;
      return [...tiles, ...right, ...bottom];
    }
    case "magazine": {
      // Newspaper cover: masthead band (0–0.10), hero photo (0.10–0.56),
      // headline band (0.56–0.65), remaining photos in a grid below (0.65–1).
      if (n === 1) return [{ x: 0, y: 0.1, w: 1, h: 0.46, rot: 0 }];
      const tiles: Tile[] = [{ x: 0, y: 0.1, w: 1, h: 0.46, rot: 0 }];
      const cols = Math.min(4, n - 1);
      const rest = gridTiles(n - 1, cols, aspect).map((t) => ({
        x: t.x,
        y: 0.65 + t.y * 0.35,
        w: t.w,
        h: t.h * 0.35,
        rot: 0,
      }));
      return [...tiles, ...rest];
    }
    case "film-strip": {
      // Real film strips: photos sit in 1–3 black bands, each band with
      // sprocket holes along its top and bottom edges.
      const rows = n <= 8 ? 1 : n <= 24 ? 2 : 3;
      const bandH = 1 / rows;
      const holeH = 0.028;
      const photoH = Math.max(0.05, bandH - holeH * 2);
      const perRow = Math.ceil(n / rows);
      const tiles: Tile[] = [];
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / perRow);
        const col = i % perRow;
        const rowCount = row === rows - 1 ? n - perRow * (rows - 1) : perRow;
        tiles.push({
          x: col / rowCount,
          y: row * bandH + holeH,
          w: 1 / rowCount,
          h: photoH,
          rot: 0,
        });
      }
      return tiles;
    }
    case "scrapbook": {
      const cols = Math.max(2, Math.round(Math.sqrt(n * aspect)));
      return gridTiles(n, cols, aspect).map((t) => ({
        ...t,
        x: t.x + (rand() - 0.5) * 0.04,
        y: t.y + (rand() - 0.5) * 0.04,
        w: t.w * 1.06,
        h: t.h * 1.06,
        rot: (rand() - 0.5) * 14,
      }));
    }
    case "polaroid": {
      const cols = Math.max(2, Math.round(Math.sqrt(n * aspect)));
      return gridTiles(n, cols, aspect).map((t, i) => ({
        ...t,
        x: t.x + (rand() - 0.5) * 0.03,
        y: t.y + (rand() - 0.5) * 0.03,
        w: t.w * 1.04,
        h: t.h * 1.04,
        rot: i % 2 === 0 ? -4 + rand() * 2 : 3 + rand() * 2,
      }));
    }
    case "dump-wall": {
      const cols = n >= 30 ? 4 : 3;
      const colHeights = new Array(cols).fill(0);
      const tiles: Tile[] = [];
      for (let i = 0; i < n; i++) {
        const col = colHeights.indexOf(Math.min(...colHeights));
        const h = 0.16 + rand() * 0.2;
        tiles.push({ x: col / cols, y: colHeights[col], w: 1 / cols, h, rot: 0 });
        colHeights[col] += h;
      }
      // Normalise heights to fill the canvas.
      const maxH = Math.max(...colHeights, 1);
      return tiles.map((t) => ({ ...t, y: t.y / maxH, h: t.h / maxH }));
    }
    case "sticker-bomb": {
      const tiles: Tile[] = [];
      let x = 0;
      let y = 0;
      let rowH = 0;
      for (let i = 0; i < n; i++) {
        const w = 0.14 + rand() * 0.22;
        const h = w * (0.8 + rand() * 0.5) * aspect;
        if (x + w > 1) {
          x = 0;
          y += rowH;
          rowH = 0;
        }
        tiles.push({ x, y, w, h, rot: (rand() - 0.5) * 18 });
        x += w * 0.92;
        rowH = Math.max(rowH, h * 0.92);
      }
      const totalH = y + rowH || 1;
      return tiles.map((t) => ({ ...t, y: t.y / totalH, h: t.h / totalH }));
    }
    case "mosaic-50":
    case "wall-100": {
      // Aspect-aware: cols = sqrt(n * aspect) keeps tiles roughly square
      // in pixels on any size. Fixed 10 cols made tall sizes (Poster A4,
      // Story 9:16) into thin vertical slivers with blank space.
      const cols = Math.max(4, Math.round(Math.sqrt(n * aspect)));
      return gridTiles(n, cols, aspect);
    }
    case "heart": {
      // Grid sized to the photo count so tiles are big enough to fill
      // the heart (the heart covers ~47% of the canvas). Aspect-aware:
      // rows = cols / aspect, so a tile is square in pixels on any size.
      // The old square grid (cols == rows in fractions) made tiles tall
      // and thin on Poster A4 / Story 9:16, and the heart sat in the
      // top half with blank white below it.
      const cols = Math.min(16, Math.max(5, Math.ceil(Math.sqrt((n / 0.47) * aspect))));
      const rows = Math.max(5, Math.round(cols / aspect));
      const cells: { cx: number; cy: number }[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const nx = (c + 0.5) / cols;
          const ny = (r + 0.5) / rows;
          if (heartInside(nx, ny)) cells.push({ cx: c, cy: r });
        }
      }
      if (cells.length === 0) return gridTiles(n, 4, aspect);
      return Array.from({ length: n }, (_, i) => {
        // Spread across the FIRST to the LAST heart cell, so the bottom
        // point of the heart is always used — the old i*cells/n sampling
        // could skip the final (bottom-point) cells entirely.
        const cell = cells[n === 1 ? 0 : Math.floor((i * (cells.length - 1)) / (n - 1))];
        return {
          x: cell.cx / cols,
          y: cell.cy / rows,
          w: 1 / cols,
          h: 1 / rows,
          rot: 0,
        };
      });
    }
    case "year-recap": {
      const cols = Math.max(2, Math.round(Math.sqrt(n * aspect)));
      return gridTiles(n, cols, aspect);
    }
    default:
      return gridTiles(n, 3, aspect);
  }
}
