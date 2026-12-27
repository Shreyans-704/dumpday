"use client";

import { useEffect, useRef, useState } from "react";

interface Photo {
  src: string;
  img: HTMLImageElement;
  // EXIF-oriented decode used for the canvas export. The preview <img>
  // auto-orients phone photos; canvas drawImage from an <img> does not
  // reliably do so (Safari especially), which made downloaded photos
  // revert to their stored shape/orientation instead of matching the
  // preview crop.
  bitmap: ImageBitmap | null;
  name: string;
  blob: Blob;
}

interface Slot {
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
}

const SEASONS = ["Winter", "Spring", "Summer", "Monsoon"];
// Months each season covers — all 12 exactly once, India-sensible.
const SEASON_MONTHS = [
  "November · December · January · February",
  "March · April",
  "May · June",
  "July · August · September · October",
];
// Odd pages (Winter, Summer) hold 5 photos, even pages (Spring, Monsoon)
// hold 6 — 22 photos in all.
function slotCount(seasonIndex: number) {
  return seasonIndex % 2 === 0 ? 5 : 6;
}

// Visual design matched to the preview Space Shreyans tested: pastel tint
// + accent per season, Caveat season title with an accent underline, Outfit
// month line, corner motif pair, plain white polaroids (no tape).
const TINTS = ["#eaf1fd", "#fff0f5", "#fff4e0", "#e6f5f1"];
const ACCENTS = ["#4a7fc9", "#ff4d8d", "#ff7a1a", "#0e9f8a"];
const INK = "#241233";
const MONTH_INK = "#5a4a72";
const MOTIF_YELLOW = "#ffb020";
const GRADIENT =
  "bg-[linear-gradient(100deg,#ff4d8d,#7c3aed_55%,#ff7a1a)]";

// Slot geometry in 1080x1350 export pixels. The same numbers drive the
// on-screen preview (as percentages) and the canvas export, so what you
// see is what downloads.
const SLOTS_5: Slot[] = [
  { x: 56, y: 204, w: 464, h: 562, rot: -3 },
  { x: 560, y: 198, w: 464, h: 562, rot: 2.4 },
  { x: 52, y: 796, w: 308, h: 460, rot: 2 },
  { x: 386, y: 804, w: 308, h: 460, rot: -2.2 },
  { x: 720, y: 796, w: 308, h: 460, rot: 3 },
];

const SLOTS_6: Slot[] = [
  { x: 52, y: 204, w: 308, h: 516, rot: -2.5 },
  { x: 386, y: 198, w: 308, h: 516, rot: 2 },
  { x: 720, y: 204, w: 308, h: 516, rot: -1.8 },
  { x: 52, y: 748, w: 308, h: 520, rot: 2.2 },
  { x: 386, y: 754, w: 308, h: 520, rot: -2.6 },
  { x: 720, y: 748, w: 308, h: 520, rot: 1.8 },
];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image"));
    img.src = src;
  });
}

async function decodeOriented(blob: Blob): Promise<ImageBitmap | null> {
  try {
    return await createImageBitmap(blob, { imageOrientation: "from-image" });
  } catch {
    try {
      return await createImageBitmap(blob);
    } catch {
      return null;
    }
  }
}

async function blobToPhoto(blob: Blob, name: string): Promise<Photo | null> {
  const src = URL.createObjectURL(blob);
  try {
    const [img, bitmap] = await Promise.all([loadImage(src), decodeOriented(blob)]);
    return { src, img, bitmap, name, blob };
  } catch {
    URL.revokeObjectURL(src);
    return null;
  }
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  photo: Photo,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const img: CanvasImageSource = photo.bitmap ?? photo.img;
  const iw = photo.bitmap ? photo.bitmap.width : photo.img.naturalWidth || photo.img.width;
  const ih = photo.bitmap ? photo.bitmap.height : photo.img.naturalHeight || photo.img.height;
  // Source-crop to the same centered region CSS object-fit: cover shows
  // in the preview. Drawing the scaled-up image without clipping let the
  // overflow spill past the polaroid frame in the exported PNG.
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
}

// --- Corner motifs --------------------------------------------------------
// One geometry, drawn as SVG in the preview and on canvas in the export:
// larger motif top-left, smaller top-right, flanking the season title.

function snowflakeLines(cx: number, cy: number, r: number) {
  return [0, 60, 120].map((deg) => {
    const rad = (deg * Math.PI) / 180;
    const dx = Math.cos(rad) * r;
    const dy = Math.sin(rad) * r;
    return { x1: cx - dx, y1: cy - dy, x2: cx + dx, y2: cy + dy };
  });
}

function bloomPetals(cx: number, cy: number, r: number) {
  return [0, 1, 2, 3, 4].map((i) => {
    const rad = ((-90 + i * 72) * Math.PI) / 180;
    return { cx: cx + Math.cos(rad) * r, cy: cy + Math.sin(rad) * r, r: r * 0.72 };
  });
}

function sunRays(cx: number, cy: number, r: number) {
  return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const rad = (i * 45 * Math.PI) / 180;
    return {
      x1: cx + Math.cos(rad) * (r + 10),
      y1: cy + Math.sin(rad) * (r + 10),
      x2: cx + Math.cos(rad) * (r + 26),
      y2: cy + Math.sin(rad) * (r + 26),
    };
  });
}

const RAIN_DROPS = [
  { cx: 78, cy: 72, r: 26 },
  { cx: 142, cy: 98, r: 19 },
  { cx: 1002, cy: 68, r: 24 },
  { cx: 938, cy: 100, r: 17 },
];

function dropPath(cx: number, cy: number, r: number) {
  return [
    `M ${cx} ${cy - r}`,
    `C ${cx + r * 0.75} ${cy - r * 0.1}, ${cx + r * 0.65} ${cy + r * 0.85}, ${cx} ${cy + r * 0.85}`,
    `C ${cx - r * 0.65} ${cy + r * 0.85}, ${cx - r * 0.75} ${cy - r * 0.1}, ${cx} ${cy - r}`,
    "Z",
  ].join(" ");
}

function SeasonMotifs({ season }: { season: number }) {
  const accent = ACCENTS[season];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1080 1350"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {season === 0 && (
        <g stroke={accent} strokeWidth={7} strokeLinecap="round" opacity={0.75}>
          {snowflakeLines(98, 86, 34).map((l, i) => (
            <line key={`a${i}`} {...l} />
          ))}
          {snowflakeLines(982, 78, 25).map((l, i) => (
            <line key={`b${i}`} {...l} />
          ))}
          <circle cx={98} cy={86} r={6} fill={accent} stroke="none" />
          <circle cx={982} cy={78} r={6} fill={accent} stroke="none" />
          <circle cx={182} cy={50} r={7} fill={accent} stroke="none" opacity={0.67} />
          <circle cx={900} cy={128} r={7} fill={accent} stroke="none" opacity={0.67} />
        </g>
      )}
      {season === 1 && (
        <g>
          {bloomPetals(98, 86, 24).map((p, i) => (
            <circle key={`a${i}`} cx={p.cx} cy={p.cy} r={p.r} fill={accent} opacity={0.5} />
          ))}
          {bloomPetals(982, 80, 18).map((p, i) => (
            <circle key={`b${i}`} cx={p.cx} cy={p.cy} r={p.r} fill={accent} opacity={0.5} />
          ))}
          <circle cx={98} cy={86} r={12} fill={MOTIF_YELLOW} />
          <circle cx={982} cy={80} r={9} fill={MOTIF_YELLOW} />
          <circle cx={182} cy={50} r={7} fill={accent} opacity={0.45} />
          <circle cx={900} cy={128} r={7} fill={accent} opacity={0.45} />
        </g>
      )}
      {season === 2 && (
        <g stroke={accent} strokeWidth={7} strokeLinecap="round">
          {sunRays(98, 86, 28).map((l, i) => (
            <line key={`a${i}`} {...l} />
          ))}
          {sunRays(982, 78, 20).map((l, i) => (
            <line key={`b${i}`} {...l} />
          ))}
          <circle cx={98} cy={86} r={28} fill={MOTIF_YELLOW} stroke="none" />
          <circle cx={982} cy={78} r={20} fill={MOTIF_YELLOW} stroke="none" />
        </g>
      )}
      {season === 3 && (
        <g fill={accent} opacity={0.65}>
          {RAIN_DROPS.map((d, i) => (
            <path key={i} d={dropPath(d.cx, d.cy, d.r)} />
          ))}
        </g>
      )}
    </svg>
  );
}

function drawMotifs(ctx: CanvasRenderingContext2D, season: number) {
  const accent = ACCENTS[season];
  ctx.save();
  ctx.lineCap = "round";
  if (season === 0) {
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;
    ctx.lineWidth = 7;
    ctx.globalAlpha = 0.75;
    const flake = (cx: number, cy: number, r: number) => {
      snowflakeLines(cx, cy, r).forEach((l) => {
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    };
    flake(98, 86, 34);
    flake(982, 78, 25);
    ctx.globalAlpha = 0.5;
    [[182, 50], [900, 128]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (season === 1) {
    const bloom = (cx: number, cy: number, r: number) => {
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.5;
      bloomPetals(cx, cy, r).forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.cx, p.cy, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = MOTIF_YELLOW;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.5, 0, Math.PI * 2);
      ctx.fill();
    };
    bloom(98, 86, 24);
    bloom(982, 80, 18);
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.45;
    [[182, 50], [900, 128]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (season === 2) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 7;
    const sun = (cx: number, cy: number, r: number) => {
      sunRays(cx, cy, r).forEach((l) => {
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
      });
      ctx.fillStyle = MOTIF_YELLOW;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    };
    sun(98, 86, 28);
    sun(982, 78, 20);
  } else {
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.65;
    RAIN_DROPS.forEach((d) => ctx.fill(new Path2D(dropPath(d.cx, d.cy, d.r))));
  }
  ctx.restore();
}

interface WrapFonts {
  caveat: string;
  outfit: string;
}

/** Renders one finished season to a 1080x1350 PNG blob. No watermark. */
async function renderSeason(
  seasonIndex: number,
  photos: (Photo | null)[],
  fonts: WrapFonts
): Promise<Blob | null> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Make sure the Space fonts are loaded before drawing text with them.
  try {
    await Promise.all([
      document.fonts.load(`700 104px ${fonts.caveat}`),
      document.fonts.load(`600 32px ${fonts.outfit}`),
    ]);
  } catch {
    // Fall back to the generic families in the font stacks below.
  }

  ctx.fillStyle = TINTS[seasonIndex];
  ctx.fillRect(0, 0, W, H);

  drawMotifs(ctx, seasonIndex);

  // Caveat season name at the top, accent underline, Outfit month line.
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = INK;
  ctx.font = `700 104px ${fonts.caveat}`;
  ctx.fillText(SEASONS[seasonIndex], W / 2, 104);
  const titleWidth = ctx.measureText(SEASONS[seasonIndex]).width;
  ctx.strokeStyle = ACCENTS[seasonIndex];
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(W / 2 - titleWidth * 0.32, 122);
  ctx.quadraticCurveTo(W / 2, 131, W / 2 + titleWidth * 0.32, 120);
  ctx.stroke();
  ctx.font = `600 32px ${fonts.outfit}`;
  ctx.fillStyle = MONTH_INK;
  try {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "1px";
  } catch {
    // letterSpacing is a progressive enhancement only.
  }
  ctx.fillText(SEASON_MONTHS[seasonIndex], W / 2, 168);
  try {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0px";
  } catch {
    // Ignore.
  }

  const slots = slotCount(seasonIndex) === 5 ? SLOTS_5 : SLOTS_6;
  slots.forEach((s, i) => {
    const photo = photos[i];
    if (!photo) return;
    ctx.save();
    ctx.translate(s.x + s.w / 2, s.y + s.h / 2);
    ctx.rotate((s.rot * Math.PI) / 180);
    // Plain white polaroid: 18px sides/top, 56px bottom chin, no tape.
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(36,18,51,0.25)";
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 12;
    ctx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    drawCover(ctx, photo, -s.w / 2 + 18, -s.h / 2 + 18, s.w - 36, s.h - 74);
    ctx.restore();
  });

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// --- Local autosave -------------------------------------------------------
// Photo blobs are kept in IndexedDB in this browser only, so a refresh or
// reopening the page restores the wrap. Nothing is uploaded to a server.
const DB_NAME = "dumpday-2026-wrap";
const STORE = "photos";

interface SavedPhoto {
  blob: Blob;
  name: string;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) {
          req.result.createObjectStore(STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error ?? new Error("Could not open local storage"));
      };
      req.onblocked = () => {
        dbPromise = null;
        reject(new Error("Local storage is blocked"));
      };
    });
  }
  return dbPromise;
}

function photoKey(season: number, slot: number) {
  // Season-prefixed so old monthly keys from local testing never restore
  // into the wrong page; Reset clears the whole store either way.
  return `season:${season}:${slot}`;
}

async function idbWrite(run: (store: IDBObjectStore) => void): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("Local save failed"));
    tx.onabort = () => reject(tx.error ?? new Error("Local save failed"));
    run(tx.objectStore(STORE));
  });
}

function savePhotos(entries: { season: number; slot: number; photo: Photo }[]) {
  return idbWrite((store) => {
    entries.forEach(({ season, slot, photo }) => {
      const saved: SavedPhoto = { blob: photo.blob, name: photo.name };
      store.put(saved, photoKey(season, slot));
    });
  });
}

function deletePhotos(keys: string[]) {
  return idbWrite((store) => keys.forEach((key) => store.delete(key)));
}

function clearSavedPhotos() {
  return idbWrite((store) => store.clear());
}

async function loadSavedPhotos(): Promise<Map<string, SavedPhoto>> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const store = tx.objectStore(STORE);
    const keysReq = store.getAllKeys();
    const valuesReq = store.getAll();
    tx.oncomplete = () => {
      const map = new Map<string, SavedPhoto>();
      keysReq.result.forEach((key, i) => {
        const value = valuesReq.result[i] as SavedPhoto | undefined;
        if (typeof key === "string" && value?.blob instanceof Blob) {
          map.set(key, value);
        }
      });
      resolve(map);
    };
    tx.onerror = () => reject(tx.error ?? new Error("Could not restore saved photos"));
    tx.onabort = () => reject(tx.error ?? new Error("Could not restore saved photos"));
  });
}

const BTN =
  "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-[0.95rem] font-bold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#ff4d8d]";
const BTN_PRIMARY = `${BTN} ${GRADIENT} text-white shadow-[0_8px_20px_rgba(255,77,141,0.32)]`;
const BTN_GHOST = `${BTN} border-[1.5px] border-[#e7dcf7] bg-transparent text-[#241233] dark:border-[#3d2760] dark:text-[#f7f0ff]`;

export default function YearWrap2026() {
  const [seasons, setSeasons] = useState<(Photo | null)[][]>(() =>
    SEASONS.map((_, i) => Array<Photo | null>(slotCount(i)).fill(null))
  );
  const [notice, setNotice] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [armedClear, setArmedClear] = useState<number | null>(null);
  const [saveStatus, setSaveStatus] = useState<"restoring" | "saving" | "saved" | "error">(
    "restoring"
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const singleRef = useRef<HTMLInputElement>(null);
  const multiRef = useRef<HTMLInputElement>(null);
  const targetRef = useRef<{ season: number; slot: number | null }>({ season: 0, slot: null });
  const seasonsRef = useRef(seasons);

  useEffect(() => {
    seasonsRef.current = seasons;
  }, [seasons]);

  // Release preview object URLs on unmount. The saved blobs stay in
  // IndexedDB so the wrap is still here next time.
  useEffect(() => {
    return () => {
      seasonsRef.current.flat().forEach((p) => p && URL.revokeObjectURL(p.src));
    };
  }, []);

  // Restore autosaved photos into their season/slot on page load.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const saved = await loadSavedPhotos();
        if (cancelled) return;
        if (saved.size === 0) {
          setSaveStatus("saved");
          return;
        }
        const restored = await Promise.all(
          [...saved.entries()].map(async ([key, value]) => {
            const parts = key.split(":");
            const season = parts[0] === "season" ? Number(parts[1]) : NaN;
            const slot = parts[0] === "season" ? Number(parts[2]) : NaN;
            if (
              !Number.isInteger(season) ||
              !Number.isInteger(slot) ||
              season < 0 ||
              season >= SEASONS.length ||
              slot < 0 ||
              slot >= slotCount(season)
            ) {
              return null;
            }
            const photo = await blobToPhoto(value.blob, value.name || "photo");
            return photo ? { season, slot, photo } : null;
          })
        );
        if (cancelled) {
          restored.forEach((r) => r && URL.revokeObjectURL(r.photo.src));
          return;
        }
        // Merge into empty slots only, so a photo added while restoring
        // is never overwritten by the older saved copy.
        const next = seasonsRef.current.map((m) => [...m]);
        let added = 0;
        restored.forEach((r) => {
          if (!r) return;
          if (!next[r.season][r.slot]) {
            next[r.season][r.slot] = r.photo;
            added += 1;
          } else {
            URL.revokeObjectURL(r.photo.src);
          }
        });
        if (added > 0) {
          seasonsRef.current = next;
          setSeasons(next);
        }
        setSaveStatus("saved");
      } catch {
        if (!cancelled) setSaveStatus("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const doneCount = seasons.filter((m) => m.every(Boolean)).length;
  const photoCount = seasons.flat().filter(Boolean).length;
  const anyFilled = photoCount > 0;

  function applySeasons(next: (Photo | null)[][]) {
    seasonsRef.current = next;
    setSeasons(next);
  }

  // The next/font variables live on the page wrapper; read the resolved
  // family names so the canvas export draws with Caveat/Outfit too.
  function wrapFonts(): WrapFonts {
    const el = rootRef.current;
    if (el) {
      const styles = getComputedStyle(el);
      const caveat = styles.getPropertyValue("--font-caveat").trim();
      const outfit = styles.getPropertyValue("--font-outfit").trim();
      if (caveat && outfit) return { caveat, outfit };
    }
    return { caveat: "Caveat, cursive", outfit: "Outfit, sans-serif" };
  }

  async function persist(entries: { season: number; slot: number; photo: Photo }[]) {
    if (entries.length === 0) return;
    setSaveStatus("saving");
    try {
      await savePhotos(entries);
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
    }
  }

  async function removeSaved(keys: string[]) {
    if (keys.length === 0) return;
    setSaveStatus("saving");
    try {
      await deletePhotos(keys);
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
    }
  }

  function pickSlot(season: number, slot: number) {
    targetRef.current = { season, slot };
    singleRef.current?.click();
  }

  function pickSeason(season: number) {
    targetRef.current = { season, slot: null };
    multiRef.current?.click();
  }

  async function onSingle(files: FileList | null) {
    const file = files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const { season, slot } = targetRef.current;
    if (slot === null) return;
    const photo = await blobToPhoto(file, file.name);
    if (!photo) {
      setNotice("That photo could not be loaded. Try another one.");
      return;
    }
    setNotice("");
    const next = seasonsRef.current.map((m) => [...m]);
    const old = next[season][slot];
    if (old) URL.revokeObjectURL(old.src);
    next[season][slot] = photo;
    applySeasons(next);
    void persist([{ season, slot, photo }]);
  }

  async function onMulti(files: FileList | null) {
    if (!files) return;
    const { season } = targetRef.current;
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) return;
    const loaded: Photo[] = [];
    for (const file of list) {
      const photo = await blobToPhoto(file, file.name);
      if (photo) loaded.push(photo);
    }
    if (loaded.length === 0) {
      setNotice("Those photos could not be loaded. Try again.");
      return;
    }
    setNotice("");
    const next = seasonsRef.current.map((m) => [...m]);
    const target = next[season];
    // Fill empty slots first; if the season is already full, replace
    // from the first slot so re-picking a season just works.
    const order = [
      ...target.map((p, i) => (p ? -1 : i)).filter((i) => i >= 0),
      ...target.map((_, i) => i),
    ];
    const entries: { season: number; slot: number; photo: Photo }[] = [];
    loaded.slice(0, target.length).forEach((photo, k) => {
      const idx = order[k];
      if (target[idx]) URL.revokeObjectURL(target[idx]!.src);
      target[idx] = photo;
      entries.push({ season, slot: idx, photo });
    });
    // Extra photos beyond the slot count are not kept.
    loaded.slice(target.length).forEach((p) => URL.revokeObjectURL(p.src));
    applySeasons(next);
    void persist(entries);
  }

  function clearSeason(season: number) {
    // Two-step like the Space: first tap arms ("Sure?"), second clears.
    if (armedClear !== season) {
      setArmedClear(season);
      window.setTimeout(() => setArmedClear((a) => (a === season ? null : a)), 3000);
      return;
    }
    setArmedClear(null);
    const next = seasonsRef.current.map((m) => [...m]);
    next[season].forEach((p) => p && URL.revokeObjectURL(p.src));
    const keys = next[season].map((_, si) => photoKey(season, si));
    next[season] = Array<Photo | null>(next[season].length).fill(null);
    applySeasons(next);
    void removeSaved(keys);
  }

  async function clearAll() {
    if (!window.confirm("Remove all saved 2026 Wrap photos from this browser?")) return;
    seasonsRef.current.flat().forEach((p) => p && URL.revokeObjectURL(p.src));
    applySeasons(SEASONS.map((_, i) => Array<Photo | null>(slotCount(i)).fill(null)));
    setSaveStatus("saving");
    try {
      await clearSavedPhotos();
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
    }
  }

  async function downloadSeason(season: number) {
    const blob = await renderSeason(season, seasons[season], wrapFonts());
    if (!blob) {
      setNotice("Download failed in this browser. Try again.");
      return;
    }
    downloadBlob(blob, `dumpday-2026-${String(season + 1).padStart(2, "0")}-${SEASONS[season].toLowerCase()}.png`);
  }

  async function downloadAll() {
    setDownloading(true);
    setNotice("");
    try {
      for (let i = 0; i < SEASONS.length; i++) {
        if (!seasons[i].every(Boolean)) continue;
        const blob = await renderSeason(i, seasons[i], wrapFonts());
        if (blob) {
          downloadBlob(blob, `dumpday-2026-${String(i + 1).padStart(2, "0")}-${SEASONS[i].toLowerCase()}.png`);
        }
        // Small gap so the browser accepts each download in turn.
        await new Promise((r) => setTimeout(r, 400));
      }
      setNotice("Done. If your browser asks, allow multiple downloads from DumpDay.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div ref={rootRef}>
      {/* Sticky toolbar, offset below the site header. */}
      <div className="sticky top-[74px] z-30 mb-[18px] mt-5 flex flex-wrap items-center gap-x-[18px] gap-y-3 rounded-[20px] border-[1.5px] border-[#e7dcf7] bg-white px-4 py-3.5 shadow-[0_14px_34px_rgba(84,38,145,0.14)] dark:border-[#3d2760] dark:bg-[#241638] dark:shadow-[0_14px_34px_rgba(0,0,0,0.42)]">
        <div className="min-w-[220px] flex-1">
          <p className="mb-[7px] text-[0.95rem] font-bold">
            {photoCount} of 22 photos{" "}
            <span className="font-medium text-[#6f5f84] dark:text-[#c3b2dd]">
              · {doneCount} of 4 seasons ready
            </span>
          </p>
          <div
            role="progressbar"
            aria-valuenow={photoCount}
            aria-valuemin={0}
            aria-valuemax={22}
            aria-label={`${photoCount} of 22 photos added`}
            className="h-2.5 overflow-hidden rounded-full bg-[#e7dcf7] dark:bg-[#3d2760]"
          >
            <div
              className={`h-full rounded-full ${GRADIENT} transition-[width] duration-[350ms] ease-out`}
              style={{ width: `${(photoCount / 22) * 100}%` }}
            />
          </div>
        </div>
        <button
          onClick={() => void clearAll()}
          disabled={!anyFilled || saveStatus === "restoring"}
          className={BTN_GHOST}
        >
          Clear all
        </button>
        <button
          onClick={() => void downloadAll()}
          disabled={doneCount === 0 || downloading}
          className={BTN_PRIMARY}
        >
          {downloading ? "Downloading…" : "Download all ready"}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <p className="text-sm text-[#6f5f84] dark:text-[#c3b2dd]">
          Tap a frame to add or replace a photo. Photos are saved only in this
          browser, so they stay after a refresh. They never leave your device.
        </p>
        <p
          aria-live="polite"
          className={`text-xs font-bold ${
            saveStatus === "error" ? "text-[#d61c4e]" : "text-[#6f5f84] dark:text-[#c3b2dd]"
          }`}
        >
          {saveStatus === "restoring" && "Restoring saved photos…"}
          {saveStatus === "saving" && "Saving in this browser…"}
          {saveStatus === "saved" && "Saved in this browser"}
          {saveStatus === "error" &&
            "Couldn't save in this browser. Download your seasons before refreshing."}
        </p>
      </div>
      {notice && (
        <p className="mt-3 text-sm font-medium text-[#6f5f84] dark:text-[#c3b2dd]">{notice}</p>
      )}

      {/* Season jump chips */}
      <nav aria-label="Jump to a season" className="mb-[26px] mt-4 flex flex-wrap gap-2">
        {SEASONS.map((name, mi) => {
          const filled = seasons[mi].filter(Boolean).length;
          const ready = filled === slotCount(mi);
          return (
            <a
              key={name}
              href={`#wrap-${name.toLowerCase()}`}
              className={`inline-flex min-h-10 items-center gap-2 rounded-full border-[1.5px] bg-white px-[13px] py-1.5 text-[0.9rem] font-semibold dark:bg-[#241638] ${
                ready ? "border-[#ff4d8d]" : "border-[#e7dcf7] dark:border-[#3d2760]"
              }`}
            >
              {name}
              <span
                className={`rounded-full px-[7px] py-0.5 text-[0.76rem] font-bold ${
                  ready
                    ? `${GRADIENT} text-white`
                    : "bg-[#f6f1ff] text-[#6f5f84] dark:bg-[#170d26] dark:text-[#c3b2dd]"
                }`}
              >
                {filled}/{slotCount(mi)}
              </span>
            </a>
          );
        })}
      </nav>

      <input
        ref={singleRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void onSingle(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={multiRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          void onMulti(e.target.files);
          e.target.value = "";
        }}
      />

      <div className="grid gap-[34px] min-[860px]:grid-cols-2 min-[860px]:gap-x-[30px] min-[860px]:gap-y-[38px]">
        {SEASONS.map((name, mi) => {
          const slots = slotCount(mi) === 5 ? SLOTS_5 : SLOTS_6;
          const filled = seasons[mi].filter(Boolean).length;
          const complete = filled === slots.length;
          return (
            <section
              key={name}
              id={`wrap-${name.toLowerCase()}`}
              aria-label={`${name} 2026 collage`}
              className="scroll-mt-[190px]"
            >
              <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
                <h2 className="text-[1.45rem] font-extrabold tracking-[-0.01em]">
                  <span style={{ color: ACCENTS[mi] }}>
                    {String(mi + 1).padStart(2, "0")}
                  </span>{" "}
                  {name}
                </h2>
                <p
                  className="text-[0.9rem] font-semibold"
                  style={complete ? { color: ACCENTS[mi] } : undefined}
                >
                  <span className={complete ? undefined : "text-[#6f5f84] dark:text-[#c3b2dd]"}>
                    {complete ? `${slots.length} photos · ready` : `${filled} of ${slots.length} photos`}
                  </span>
                </p>
              </div>

              <div
                className="relative w-full overflow-hidden rounded-[14px] shadow-[0_14px_34px_rgba(84,38,145,0.14)] [container-type:inline-size]"
                style={{ aspectRatio: "4 / 5", background: TINTS[mi] }}
              >
                <SeasonMotifs season={mi} />
                <div className="pointer-events-none absolute inset-x-0 top-[0.9%] px-2 text-center">
                  <p
                    className="text-[9.6cqw] font-bold leading-none"
                    style={{ fontFamily: "var(--font-caveat), cursive", color: INK }}
                  >
                    <span className="relative inline-block">
                      {name}
                      <span
                        aria-hidden="true"
                        className="absolute left-[16%] right-[16%] top-[calc(100%+0.1cqw)] h-[max(3px,0.8cqw)] -rotate-[1.2deg] rounded-full"
                        style={{ background: ACCENTS[mi] }}
                      />
                    </span>
                  </p>
                  <p
                    className="mt-[1.9cqw] whitespace-nowrap text-[2.95cqw] font-semibold leading-[1.15] tracking-[0.03em]"
                    style={{ color: MONTH_INK }}
                  >
                    {SEASON_MONTHS[mi]}
                  </p>
                </div>
                {slots.map((s, si) => {
                  const photo = seasons[mi][si];
                  return (
                    <button
                      key={si}
                      onClick={() => pickSlot(mi, si)}
                      aria-label={
                        photo
                          ? `Replace ${name} photo ${si + 1}`
                          : `Add ${name} photo ${si + 1} of ${slots.length}`
                      }
                      className="group absolute bg-white p-[1.6667cqw] pb-[5.1852cqw] shadow-[0_1.2cqw_3cqw_rgba(36,18,51,0.22)] transition hover:z-10"
                      style={{
                        left: `${(s.x / 1080) * 100}%`,
                        top: `${(s.y / 1350) * 100}%`,
                        width: `${(s.w / 1080) * 100}%`,
                        height: `${(s.h / 1350) * 100}%`,
                        transform: `rotate(${s.rot}deg)`,
                      }}
                    >
                      {!photo && (
                        <span
                          aria-hidden="true"
                          className="absolute -left-2 -top-2.5 z-10 flex h-[26px] w-[26px] -rotate-[8deg] items-center justify-center rounded-full border-2 border-white text-[0.8rem] font-extrabold text-white"
                          style={{ background: ACCENTS[mi] }}
                        >
                          {si + 1}
                        </span>
                      )}
                      {photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={photo.src} alt={photo.name} className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full w-full flex-col items-center justify-center gap-[1cqw] bg-[linear-gradient(150deg,#ffe3ef,#e9e0ff_55%,#ffe8d6)]">
                          <span className="flex h-[9cqw] max-h-11 w-[9cqw] max-w-11 items-center justify-center rounded-full bg-white text-[6cqw] font-semibold leading-none text-[#ff4d8d] shadow-[0_4px_12px_rgba(124,58,237,0.22)]">
                            +
                          </span>
                          <span className="text-[3.4cqw] font-bold tracking-[0.01em] text-[#7c3aed]">
                            Add photo
                          </span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                <button onClick={() => pickSeason(mi)} className={`${BTN_GHOST} flex-[1_1_140px]`}>
                  Add photos
                </button>
                <button
                  onClick={() => void downloadSeason(mi)}
                  disabled={!complete}
                  className={`${BTN_PRIMARY} flex-[1_1_170px]`}
                >
                  {complete
                    ? "Download PNG"
                    : `Add ${slots.length - filled} more to download`}
                </button>
                {filled > 0 && (
                  <button
                    onClick={() => clearSeason(mi)}
                    className={`px-1 text-[0.88rem] font-semibold ${
                      armedClear === mi
                        ? "text-[#d61c4e]"
                        : "text-[#6f5f84] dark:text-[#c3b2dd]"
                    }`}
                  >
                    {armedClear === mi ? "Sure?" : "Clear"}
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-11 text-center text-[0.92rem] leading-[1.6] text-[#6f5f84] dark:text-[#c3b2dd]">
        <p
          className="text-2xl text-[#241233] dark:text-[#f7f0ff]"
          style={{ fontFamily: "var(--font-caveat), cursive" }}
        >
          that&apos;s a wrap on 2026
        </p>
        <p>
          Post them in order, Winter to Monsoon, as one carousel — or one
          season at a time.
        </p>
      </div>
    </div>
  );
}
