"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LAYOUTS, SIZES, buildTiles, getLayoutChrome, getSize, mulberry32 } from "../lib/layouts";

interface Photo {
  id: string;
  src: string;
  img: HTMLImageElement;
  // EXIF-oriented decode for canvas export; preview <img> auto-orients,
  // canvas drawImage from an <img> does not reliably do so.
  bitmap?: ImageBitmap | null;
  name: string;
}

const FREE_LIMIT = 25;
// Option 2 (Shreyans, 3 Dec 2026): free tier copy says 25 photos, but the
// big export watermark starts after 20 photos (i.e. at 21). Keep these two
// thresholds separate — do not merge them back into one constant.
const WATERMARK_LIMIT = 20;
const MAX_PHOTOS = 100;

const SAMPLE_GRADIENTS: [string, string][] = [
  ["#ff4d8d", "#ff7a1a"],
  ["#7c3aed", "#6366f1"],
  ["#06b6d4", "#22c55e"],
  ["#f59e0b", "#ef4444"],
  ["#ec4899", "#8b5cf6"],
  ["#14b8a6", "#3b82f6"],
  ["#f97316", "#eab308"],
  ["#8b5cf6", "#ec4899"],
  ["#22c55e", "#84cc16"],
  ["#3b82f6", "#7c3aed"],
  ["#ef4444", "#f97316"],
  ["#6366f1", "#06b6d4"],
];

const SAMPLE_LABELS = [
  "Birthday", "Trip", "College", "Besties", "Couple", "Fest",
  "Farewell", "Food", "Sunset", "Concert", "Month Dump", "New Year",
];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image"));
    img.src = src;
  });
}

function makeSamplePhoto(i: number): Photo {
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 600;
  const ctx = canvas.getContext("2d")!;
  const [a, b] = SAMPLE_GRADIENTS[i % SAMPLE_GRADIENTS.length];
  const g = ctx.createLinearGradient(0, 0, 600, 600);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 600, 600);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = "900 72px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(String(i + 1), 300, 290);
  ctx.font = "700 40px Arial, sans-serif";
  ctx.fillText(SAMPLE_LABELS[i % SAMPLE_LABELS.length], 300, 360);
  const img = new Image();
  img.src = canvas.toDataURL("image/png");
  return { id: `sample-${i}-${Date.now()}`, src: img.src, img, name: SAMPLE_LABELS[i % SAMPLE_LABELS.length] };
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
  // Source-crop to the centered region object-fit: cover shows in the
  // preview; drawing scaled-up without clipping spilled past the tile.
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
}

/** Rounded-rect path (avoids relying on ctx.roundRect support). */
function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export default function CollageEditor({
  layoutId,
  setLayoutId,
  exampleRequest,
}: {
  layoutId: string;
  setLayoutId: (id: string) => void;
  /** From the Live Examples section: apply this layout, loading sample photos if the editor is empty. */
  exampleRequest?: { layoutId: string; nonce: number } | null;
}) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [sizeId, setSizeId] = useState<string>("post-1-1");
  const [seed, setSeed] = useState(7);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const size = getSize(sizeId);
  const tiles = useMemo(
    () => buildTiles(layoutId, photos.length, size.ratio, seed),
    [layoutId, photos.length, size.ratio, seed]
  );
  const chrome = useMemo(
    () => getLayoutChrome(layoutId, photos.length),
    [layoutId, photos.length]
  );

  // Live example request: apply the layout; load samples only if empty.
  useEffect(() => {
    if (!exampleRequest) return;
    setLayoutId(exampleRequest.layoutId);
    setPhotos((prev) => {
      if (prev.length > 0) return prev;
      return Array.from({ length: 12 }, (_, i) => makeSamplePhoto(i));
    });
    setNotice("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exampleRequest?.nonce]);

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) return;
    setNotice("");
    const room = MAX_PHOTOS - photos.length;
    const take = list.slice(0, room);
    if (take.length < list.length) {
      setNotice(`DumpDay supports up to ${MAX_PHOTOS} photos per collage.`);
    }
    const loaded: Photo[] = [];
    for (const file of take) {
      const src = URL.createObjectURL(file);
      try {
        const img = await loadImage(src);
        let bitmap: ImageBitmap | null = null;
        try {
          bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
        } catch {
          try { bitmap = await createImageBitmap(file); } catch { bitmap = null; }
        }
        loaded.push({ id: `${Date.now()}-${Math.random()}`, src, img, bitmap, name: file.name });
      } catch {
        URL.revokeObjectURL(src);
      }
    }
    setPhotos((prev) => [...prev, ...loaded]);
  }, [photos.length]);

  function addSamples() {
    setPhotos((prev) => [...prev, ...Array.from({ length: 12 }, (_, i) => makeSamplePhoto(i))].slice(0, MAX_PHOTOS));
  }

  function shuffle() {
    setPhotos((prev) => {
      const arr = [...prev];
      const rand = mulberry32(Date.now());
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    });
    setSeed(Math.floor(Math.random() * 100000));
  }

  function swap(i: number, j: number) {
    if (i === j) return;
    setPhotos((prev) => {
      const arr = [...prev];
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return arr;
    });
  }

  function removePhoto(id: string) {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  }

  /** Renders the current collage to a file blob (used by both Download and Share). */
  async function renderCollageBlob(format: "png" | "jpeg"): Promise<Blob | null> {
    if (photos.length === 0) {
      setNotice("Add some photos first.");
      return null;
    }
    setExporting(true);
    setNotice("");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = size.w;
      canvas.height = size.h;
      const ctx = canvas.getContext("2d")!;
      const W = canvas.width;
      const H = canvas.height;

      // Background + layout chrome.
      if (chrome.kind === "sticker") {
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, "#ff4d8d");
        g.addColorStop(0.5, "#7c3aed");
        g.addColorStop(1, "#ff7a1a");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, W, H);
      }

      if (chrome.kind === "magazine") {
        // Masthead: rules + "DumpDay" wordmark.
        ctx.fillStyle = "#111111";
        ctx.fillRect(0, H * 0.008, W, Math.max(2, H * 0.004));
        ctx.fillRect(0, H * 0.092, W, Math.max(2, H * 0.004));
        ctx.font = `900 ${Math.round(H * 0.058)}px Georgia, "Times New Roman", serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("DumpDay", W / 2, H * 0.052);
        // Headline band.
        ctx.font = `800 ${Math.round(H * 0.034)}px Arial, sans-serif`;
        ctx.fillText("100 photos. One collage.", W / 2, H * 0.605);
        ctx.textBaseline = "alphabetic";
      }

      if (chrome.kind === "film") {
        const bandH = H / chrome.rows;
        const holes = Math.max(8, Math.round(30 * size.ratio));
        const holeW = (W / holes) * 0.55;
        const holeHpx = chrome.holeH * H * 0.62;
        for (let r = 0; r < chrome.rows; r++) {
          const bandY = r * bandH;
          ctx.fillStyle = "#0a0a0a";
          ctx.fillRect(0, bandY, W, bandH);
          ctx.fillStyle = "#ffffff";
          for (let i = 0; i < holes; i++) {
            const hx = ((i + 0.5) / holes) * W - holeW / 2;
            rr(ctx, hx, bandY + chrome.holeH * H * 0.19, holeW, holeHpx, holeHpx / 2);
            ctx.fill();
            rr(ctx, hx, bandY + bandH - chrome.holeH * H * 0.81, holeW, holeHpx, holeHpx / 2);
            ctx.fill();
          }
        }
      }

      const gap = 6;
      tiles.forEach((t, i) => {
        const photo = photos[i % photos.length];
        const x = t.x * W;
        const y = t.y * H;
        const w = t.w * W;
        const h = t.h * H;
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate((t.rot * Math.PI) / 180);
        if (layoutId === "polaroid") {
          ctx.fillStyle = "#ffffff";
          ctx.shadowColor = "rgba(0,0,0,0.25)";
          ctx.shadowBlur = 18;
          ctx.fillRect(-w / 2, -h / 2, w, h);
          ctx.shadowBlur = 0;
          drawCover(ctx, photo, -w / 2 + w * 0.05, -h / 2 + h * 0.05, w * 0.9, h * 0.72);
        } else if (chrome.kind === "sticker") {
          // Thick white sticker border + star badge on every third tile.
          const bw = Math.max(5, W * 0.007);
          ctx.fillStyle = "#ffffff";
          ctx.shadowColor = "rgba(0,0,0,0.35)";
          ctx.shadowBlur = 16;
          rr(ctx, -w / 2 - bw, -h / 2 - bw, w + bw * 2, h + bw * 2, bw * 1.6);
          ctx.fill();
          ctx.shadowBlur = 0;
          drawCover(ctx, photo, -w / 2, -h / 2, w, h);
          if (i % 3 === 0) {
            ctx.font = `${Math.round(w * 0.2)}px Arial, sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.lineWidth = Math.max(2, w * 0.02);
            ctx.strokeStyle = "rgba(0,0,0,0.45)";
            ctx.strokeText("★", w / 2 - w * 0.1, -h / 2 + w * 0.14);
            ctx.fillStyle = "#facc15";
            ctx.fillText("★", w / 2 - w * 0.1, -h / 2 + w * 0.14);
            ctx.textBaseline = "alphabetic";
          }
        } else {
          drawCover(ctx, photo, -w / 2 + gap / 2, -h / 2 + gap / 2, w - gap, h - gap);
        }
        ctx.restore();
      });
      // Heart boundary: a pink outline around the heart shape, so the
      // shape reads as a heart in the downloaded PNG too, not just a
      // pile of photos that happens to be heart-ish.
      if (layoutId === "heart") {
        ctx.save();
        ctx.strokeStyle = "#ff4d8d";
        ctx.lineWidth = Math.max(6, W * 0.012);
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(W * 0.5, H * 0.9);
        ctx.bezierCurveTo(W * 0.22, H * 0.68, W * 0.08, H * 0.5, W * 0.08, H * 0.33);
        ctx.bezierCurveTo(W * 0.08, H * 0.19, W * 0.2, H * 0.1, W * 0.3, H * 0.1);
        ctx.bezierCurveTo(W * 0.39, H * 0.1, W * 0.46, H * 0.16, W * 0.5, H * 0.25);
        ctx.bezierCurveTo(W * 0.54, H * 0.16, W * 0.61, H * 0.1, W * 0.7, H * 0.1);
        ctx.bezierCurveTo(W * 0.8, H * 0.1, W * 0.92, H * 0.19, W * 0.92, H * 0.33);
        ctx.bezierCurveTo(W * 0.92, H * 0.5, W * 0.78, H * 0.68, W * 0.5, H * 0.9);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // Free-export watermark (spec: free exports carry a small brand mark).
      ctx.save();
      ctx.font = `700 ${Math.round(W * 0.022)}px Arial, sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 8;
      ctx.textAlign = "right";
      ctx.fillText("DumpDay", W - 24, H - 24);
      ctx.restore();
      // Over 20 photos = watermark territory: a big centre watermark across the
      // collage, so the free export is clearly not the clean paid version.
      // (Free tier copy still says 25 — Option 2, Shreyans 3 Dec 2026.)
      // Pro (paid via Razorpay QR) removes it.
      if (photos.length > WATERMARK_LIMIT) {
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.rotate((-24 * Math.PI) / 180);
        ctx.font = `900 ${Math.round(W * 0.085)}px Arial, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.shadowColor = "rgba(0,0,0,0.45)";
        ctx.shadowBlur = 10;
        ctx.fillText("DumpDay", 0, 0);
        ctx.font = `700 ${Math.round(W * 0.028)}px Arial, sans-serif`;
        ctx.fillText("dumpday.app  •  Pro removes this", 0, Math.round(W * 0.07));
        ctx.restore();
      }
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, format === "png" ? "image/png" : "image/jpeg", 0.92)
      );
      if (!blob) throw new Error("Export failed");
      return blob;
    } catch {
      setNotice("Export failed in this browser. Try fewer photos or another format.");
      return null;
    } finally {
      setExporting(false);
    }
  }

  async function exportCollage(format: "png" | "jpeg") {
    const blob = await renderCollageBlob(format);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dumpday-collage-${size.id}.${format === "png" ? "png" : "jpg"}`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(
      photos.length > WATERMARK_LIMIT
        ? `Exported with a big DumpDay watermark. Pro (Rs 99/month) removes it and unlocks all ${MAX_PHOTOS} photos.`
        : "Exported. Free exports carry a small DumpDay watermark — Pro removes it."
    );
  }

  /** Direct share to Instagram / Facebook / WhatsApp via the phone's share sheet. */
  async function shareCollage() {
    const blob = await renderCollageBlob("png");
    if (!blob) return;
    const file = new File([blob], `dumpday-collage-${size.id}.png`, { type: "image/png" });
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: "My DumpDay collage",
          text: "Made with DumpDay — 100 photos. One collage. dumpday.app",
        });
        setNotice("Shared. Pick Instagram, Facebook or WhatsApp from the share sheet.");
        return;
      } catch {
        // User closed the share sheet — fall through to download.
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dumpday-collage-${size.id}.png`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice("Your phone or browser can't share files directly, so the collage was downloaded — share that file to Instagram or Facebook from your gallery.");
  }

  const overFree = photos.length > FREE_LIMIT;
  const overWatermark = photos.length > WATERMARK_LIMIT;
  const isSticker = chrome.kind === "sticker";
  const isFilm = chrome.kind === "film";
  const isMagazine = chrome.kind === "magazine";
  const filmRows = chrome.kind === "film" ? chrome.rows : 0;
  const filmHoleH = chrome.kind === "film" ? chrome.holeH : 0;
  const filmHoles = isFilm ? Math.max(8, Math.round(28 * size.ratio)) : 0;

  return (
    <div className="card rounded-[2rem] p-4 sm:p-6">
      {/* Upload */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void addFiles(e.dataTransfer.files);
        }}
        className="rounded-[1.6rem] border-2 border-dashed border-[#ff4d8d]/60 bg-[#fff0f5]/80 p-6 text-center dark:bg-[#3a1430]/50"
      >
        <p className="text-lg font-extrabold">Drop your <span className="font-display dumpday-gradient-text text-[1.35em] font-bold">photos</span> here</p>
        <p className="mt-1 text-sm text-[#6f5f84] dark:text-[#c3b2dd]">
          4 to {MAX_PHOTOS} photos. Free up to {FREE_LIMIT}, Pro up to {MAX_PHOTOS}. They never leave your device.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button onClick={() => fileRef.current?.click()} className="dumpday-gradient h-11 rounded-full px-6 text-sm font-extrabold text-white shadow-[0_6px_16px_rgba(255,77,141,0.35)] transition hover:opacity-90">
            Choose photos
          </button>
          <button onClick={addSamples} className="h-11 rounded-full border-[1.5px] border-[#e7dcf7] bg-white px-6 text-sm font-extrabold transition hover:border-[#ff4d8d] dark:border-[#3d2760] dark:bg-[#241638]">
            Try 12 sample photos
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) void addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        {photos.length > 0 && (
          <p className="mt-3 text-sm font-semibold">
            {photos.length} photo{photos.length === 1 ? "" : "s"} added
            {overFree && <span className="text-[#c81e63] dark:text-[#ff8fb5]"> — Pro unlocks all {MAX_PHOTOS} (free covers {FREE_LIMIT})</span>}
          </p>
        )}
      </div>

      {/* Selected photos — always visible, phone / iPad / laptop.
          On phones the collage tiles are tiny and the hover-only ✕ never
          shows, so this strip is how the user sees what got selected. */}
      {photos.length > 0 && (
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold">
              Your photos ({photos.length})
              {overWatermark && <span className="text-[#c81e63] dark:text-[#ff8fb5]"> — over {WATERMARK_LIMIT}, export gets a big DumpDay watermark</span>}
            </p>
            <button onClick={() => setPhotos([])} className="text-xs font-bold text-[#6f5f84] dark:text-[#c3b2dd] underline">
              Clear all
            </button>
          </div>
          <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
            {photos.map((p, i) => (
              <div key={p.id} className="relative aspect-square overflow-hidden rounded-lg ring-1 ring-[#e7dcf7] dark:ring-[#3d2760]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt={p.name} className="h-full w-full object-cover" />
                <span className="absolute left-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-[10px] font-bold text-white">
                  {i + 1}
                </span>
                <button
                  onClick={() => removePhoto(p.id)}
                  aria-label={`Remove photo ${i + 1}`}
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-xs text-white"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {photos.length > 0 && (
        <>
          {/* Controls */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold">Size</span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Collage size">
              {SIZES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSizeId(s.id)}
                  aria-pressed={sizeId === s.id}
                  className={`h-10 rounded-full border px-4 text-sm font-bold ${
                    sizeId === s.id
                      ? "dumpday-gradient border-transparent text-white"
                      : "border-[#e7dcf7] bg-white text-[#241233] dark:border-[#3d2760] dark:bg-[#241638] dark:text-white"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <button onClick={shuffle} className="h-10 rounded-full bg-[#241233] px-5 text-sm font-bold text-white dark:bg-white dark:text-[#241233]">
              🔀 Shuffle
            </button>
            <button onClick={() => setPhotos([])} className="h-10 rounded-full border-[1.5px] border-[#e7dcf7] bg-white px-5 text-sm font-extrabold transition hover:border-[#ff4d8d] dark:border-[#3d2760] dark:bg-[#241638]">
              Clear all
            </button>
            <span className="ml-auto text-xs text-[#6f5f84] dark:text-[#c3b2dd]">Drag a photo onto another to swap them.</span>
          </div>
          <p className="mt-2 text-xs text-[#6f5f84] dark:text-[#c3b2dd]">
            Pick a size for where you will post it: Story / Reel 9:16 for Instagram Reels and Stories, Post 4:5 or 1:1 for the Instagram and Facebook feed, Landscape 16:9 for Facebook and YouTube.
          </p>

          {/* Layout picker */}
          <div className="mt-4 flex flex-wrap gap-2">
            {LAYOUTS.map((l) => (
              <button
                key={l.id}
                onClick={() => setLayoutId(l.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                  layoutId === l.id
                    ? "dumpday-gradient border-transparent text-white"
                    : "border-[#e7dcf7] bg-white transition hover:border-[#ff4d8d] dark:border-[#3d2760] dark:bg-[#241638]"
                }`}
              >
                {l.name}
                {l.pro ? " • Pro" : ""}
              </button>
            ))}
          </div>

          {/* Canvas preview */}
          <div className="mt-5 flex justify-center">
            <div
              className="relative w-full overflow-hidden rounded-2xl shadow-inner"
              style={{
                aspectRatio: size.ratio,
                maxWidth: size.ratio >= 1 ? 640 : 420,
                background: isSticker
                  ? "linear-gradient(135deg,#ff4d8d,#7c3aed 50%,#ff7a1a)"
                  : isFilm
                    ? "#0a0a0a"
                    : "#ffffff",
              }}
            >
              {/* Magazine masthead + headline */}
              {isMagazine && (
                <>
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col items-center justify-center border-y-2 border-[#241233] bg-white"
                    style={{ height: "10%" }}
                  >
                    <span className="font-serif text-2xl font-black tracking-tight text-[#241233] sm:text-4xl">
                      DumpDay
                    </span>
                  </div>
                  <div
                    className="pointer-events-none absolute inset-x-0 z-10 flex items-center justify-center bg-white px-2 text-center"
                    style={{ top: "56%", height: "9%" }}
                  >
                    <span className="text-sm font-extrabold text-[#241233] sm:text-xl">
                      100 photos. One collage.
                    </span>
                  </div>
                </>
              )}
              {/* Film strip bands + sprocket holes */}
              {isFilm &&
                Array.from({ length: filmRows }, (_, r) => {
                  const bandH = 100 / filmRows;
                  const holeH = filmHoleH * 100;
                  return (
                    <div key={r} className="absolute inset-x-0 bg-black" style={{ top: `${r * bandH}%`, height: `${bandH}%` }}>
                      {Array.from({ length: filmHoles }, (_, i) => (
                        <span
                          key={`t${i}`}
                          className="absolute rounded-full bg-white"
                          style={{
                            left: `${((i + 0.5) / filmHoles) * 100}%`,
                            top: `${(holeH * 0.19) / bandH * 100}%`,
                            width: `${(0.55 / filmHoles) * 100}%`,
                            height: `${(holeH * 0.62) / bandH * 100}%`,
                            transform: "translateX(-50%)",
                          }}
                        />
                      ))}
                      {Array.from({ length: filmHoles }, (_, i) => (
                        <span
                          key={`b${i}`}
                          className="absolute rounded-full bg-white"
                          style={{
                            left: `${((i + 0.5) / filmHoles) * 100}%`,
                            top: `${100 - (holeH * 0.81) / bandH * 100}%`,
                            width: `${(0.55 / filmHoles) * 100}%`,
                            height: `${(holeH * 0.62) / bandH * 100}%`,
                            transform: "translate(-50%, -100%)",
                          }}
                        />
                      ))}
                    </div>
                  );
                })}
              {layoutId === "heart" && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 z-20 h-full w-full"
                  aria-hidden="true"
                >
                  <path
                    d="M50 90 C22 68 8 50 8 33 C8 19 20 10 30 10 C39 10 46 16 50 25 C54 16 61 10 70 10 C80 10 92 19 92 33 C92 50 78 68 50 90 Z"
                    fill="none"
                    stroke="#ff4d8d"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              )}
              {overFree && (
                <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                  <span className=" -rotate-12 text-3xl font-black text-white/60 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)] sm:text-5xl">
                    DumpDay
                  </span>
                </div>
              )}
              {tiles.map((t, i) => {
                const photo = photos[i % photos.length];
                const isPolaroid = layoutId === "polaroid";
                return (
                  <div
                    key={`${photo.id}-${i}`}
                    draggable
                    onDragStart={() => setDragIndex(i)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndex !== null) swap(dragIndex, i);
                      setDragIndex(null);
                    }}
                    title="Drag onto another photo to swap"
                    className={`group absolute cursor-grab overflow-hidden ${
                      isPolaroid ? "bg-white p-[4%] pb-[14%] shadow-lg" : ""
                    } ${isSticker ? "rounded-lg border-[5px] border-white shadow-[0_6px_16px_rgba(0,0,0,0.35)]" : ""}`}
                    style={{
                      left: `${t.x * 100}%`,
                      top: `${t.y * 100}%`,
                      width: `${t.w * 100}%`,
                      height: `${t.h * 100}%`,
                      transform: `rotate(${t.rot}deg)`,
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.src} alt={photo.name} className="h-full w-full object-cover" draggable={false} />
                    {isSticker && i % 3 === 0 && (
                      <span className="absolute left-1 top-1 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-yellow-300 text-xs text-[#241233] shadow">
                        ★
                      </span>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removePhoto(photo.id);
                      }}
                      aria-label={`Remove ${photo.name}`}
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-xs text-white"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Export */}
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              onClick={() => void exportCollage("png")}
              disabled={exporting}
              className="dumpday-gradient h-12 rounded-full px-7 text-sm font-extrabold text-white shadow-[0_6px_16px_rgba(255,77,141,0.35)] transition hover:opacity-90 disabled:opacity-50"
            >
              {exporting ? "Exporting…" : "Download PNG (HD)"}
            </button>
            <button
              onClick={() => void exportCollage("jpeg")}
              disabled={exporting}
              className="h-12 rounded-full border-[1.5px] border-[#e7dcf7] bg-white px-7 text-sm font-extrabold transition hover:border-[#ff4d8d] dark:border-[#3d2760] dark:bg-[#241638]"
            >
              Download JPG
            </button>
            <button
              onClick={() => void shareCollage()}
              disabled={exporting}
              className="h-12 rounded-full border-[1.5px] border-[#e7dcf7] bg-white px-7 text-sm font-extrabold transition hover:border-[#ff4d8d] dark:border-[#3d2760] dark:bg-[#241638] disabled:opacity-50"
            >
              Share to Instagram / Facebook
            </button>
          </div>
          {notice && <p className="mt-3 text-sm font-medium text-[#6f5f84] dark:text-[#c3b2dd]">{notice}</p>}
          {overWatermark && (
            <p className="mt-3 rounded-2xl bg-[#fff0f5] p-3 text-sm font-semibold text-[#8f1448] dark:bg-[#3a1430]/60 dark:text-[#ffb3cd]">
              You have {photos.length} photos — free covers {FREE_LIMIT}, and exports over {WATERMARK_LIMIT} get a big watermark. Pro (Rs 99/month or Rs 499/year, UPI) unlocks all {MAX_PHOTOS} and removes the watermark.
            </p>
          )}
        </>
      )}
    </div>
  );
}
