"use client";

import { useEffect, useRef, useState } from "react";

interface Photo {
  src: string;
  img: HTMLImageElement;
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

// Soft paper tints + tape colours, cycling through the DumpDay palette.
const PAPER = ["#fff6ec", "#fdf0f6", "#f1ecff", "#ecfdf3", "#fff8e1", "#eaf6ff"];
const TAPE = ["#ff2e88", "#a855f7", "#ff7a18", "#06b6d4", "#f59e0b", "#22c55e"];

// Slot geometry as fractions of the 1080x1350 page. The same numbers drive
// the on-screen preview and the canvas export, so what you see is what
// downloads.
const SLOTS_5: Slot[] = [
  { x: 0.04, y: 0.14, w: 0.56, h: 0.36, rot: -2 },
  { x: 0.63, y: 0.15, w: 0.33, h: 0.25, rot: 2 },
  { x: 0.63, y: 0.42, w: 0.33, h: 0.23, rot: -1.5 },
  { x: 0.04, y: 0.52, w: 0.45, h: 0.44, rot: 1.5 },
  { x: 0.52, y: 0.67, w: 0.44, h: 0.29, rot: -2 },
];

const SLOTS_6: Slot[] = [
  { x: 0.04, y: 0.14, w: 0.44, h: 0.26, rot: -2 },
  { x: 0.52, y: 0.14, w: 0.44, h: 0.26, rot: 1.5 },
  { x: 0.04, y: 0.42, w: 0.44, h: 0.26, rot: 1.5 },
  { x: 0.52, y: 0.42, w: 0.44, h: 0.26, rot: -2 },
  { x: 0.04, y: 0.7, w: 0.44, h: 0.26, rot: -1.5 },
  { x: 0.52, y: 0.7, w: 0.44, h: 0.26, rot: 2 },
];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image"));
    img.src = src;
  });
}

async function blobToPhoto(blob: Blob, name: string): Promise<Photo | null> {
  const src = URL.createObjectURL(blob);
  try {
    const img = await loadImage(src);
    return { src, img, name, blob };
  } catch {
    URL.revokeObjectURL(src);
    return null;
  }
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

/** Renders one finished season to a 1080x1350 PNG blob. No watermark. */
async function renderSeason(seasonIndex: number, photos: (Photo | null)[]): Promise<Blob | null> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = PAPER[seasonIndex % PAPER.length];
  ctx.fillRect(0, 0, W, H);

  // Season name at the top, the months it covers under it, then 2026.
  ctx.fillStyle = "#1c1020";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "900 80px Arial, sans-serif";
  ctx.fillText(SEASONS[seasonIndex], W / 2, H * 0.045);
  ctx.font = "700 28px Arial, sans-serif";
  ctx.fillStyle = "#52525b";
  ctx.fillText(SEASON_MONTHS[seasonIndex], W / 2, H * 0.083);
  ctx.font = "700 28px Arial, sans-serif";
  ctx.fillStyle = TAPE[seasonIndex % TAPE.length];
  ctx.fillText("2 0 2 6", W / 2, H * 0.113);

  const slots = slotCount(seasonIndex) === 5 ? SLOTS_5 : SLOTS_6;
  slots.forEach((s, i) => {
    const photo = photos[i];
    if (!photo) return;
    const x = s.x * W;
    const y = s.y * H;
    const w = s.w * W;
    const h = s.h * H;
    const pad = Math.round(w * 0.045);
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate((s.rot * Math.PI) / 180);
    // Polaroid frame.
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(28,16,32,0.28)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    drawCover(ctx, photo.img, -w / 2 + pad, -h / 2 + pad, w - pad * 2, h - pad * 2.6);
    // Tape strip.
    ctx.fillStyle = TAPE[(seasonIndex + i) % TAPE.length] + "cc";
    ctx.fillRect(-w * 0.16, -h / 2 - 12, w * 0.32, 26);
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

export default function YearWrap2026() {
  const [seasons, setSeasons] = useState<(Photo | null)[][]>(() =>
    SEASONS.map((_, i) => Array<Photo | null>(slotCount(i)).fill(null))
  );
  const [notice, setNotice] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"restoring" | "saving" | "saved" | "error">(
    "restoring"
  );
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
  const anyFilled = seasons.some((m) => m.some(Boolean));

  function applySeasons(next: (Photo | null)[][]) {
    seasonsRef.current = next;
    setSeasons(next);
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
    const blob = await renderSeason(season, seasons[season]);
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
        const blob = await renderSeason(i, seasons[i]);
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
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm font-bold">
          {doneCount} of 4 seasons done
        </p>
        <button
          onClick={() => void downloadAll()}
          disabled={doneCount === 0 || downloading}
          className="dumpday-gradient h-11 rounded-full px-6 text-sm font-bold text-white disabled:opacity-40"
        >
          {downloading ? "Downloading…" : `Download all (${doneCount})`}
        </button>
        {anyFilled && (
          <button
            onClick={() => void clearAll()}
            disabled={saveStatus === "restoring"}
            className="text-xs font-bold text-zinc-500 underline disabled:opacity-40"
          >
            Reset saved wrap
          </button>
        )}
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Tap a slot to add or replace a photo. Photos are saved only in this
          browser, so they stay after a refresh. They never leave your device.
        </p>
        <p
          aria-live="polite"
          className={`text-xs font-bold ${
            saveStatus === "error" ? "text-red-600 dark:text-red-400" : "text-zinc-500"
          }`}
        >
          {saveStatus === "restoring" && "Restoring saved photos…"}
          {saveStatus === "saving" && "Saving in this browser…"}
          {saveStatus === "saved" && "Saved in this browser"}
          {saveStatus === "error" &&
            "Couldn't save in this browser. Download your seasons before refreshing."}
        </p>
      </div>
      {notice && <p className="mt-3 text-sm font-medium text-zinc-600 dark:text-zinc-400">{notice}</p>}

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

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        {SEASONS.map((name, mi) => {
          const slots = slotCount(mi) === 5 ? SLOTS_5 : SLOTS_6;
          const filled = seasons[mi].filter(Boolean).length;
          const complete = filled === slots.length;
          return (
            <section key={name} aria-label={`${name} 2026 collage`}>
              <div
                className="relative w-full overflow-hidden rounded-2xl shadow-md ring-1 ring-zinc-200 dark:ring-zinc-800"
                style={{ aspectRatio: "4 / 5", background: PAPER[mi % PAPER.length] }}
              >
                <div className="pointer-events-none absolute inset-x-0 top-[1.5%] px-2 text-center">
                  <p className="text-[clamp(1.5rem,6vw,2rem)] font-black leading-none tracking-tight text-zinc-900">
                    {name}
                  </p>
                  <p className="mt-1 text-[10px] font-bold leading-tight text-zinc-600 sm:text-[11px]">
                    {SEASON_MONTHS[mi]}
                  </p>
                  <p
                    className="mt-0.5 text-[10px] font-bold tracking-[0.35em] sm:text-[11px]"
                    style={{ color: TAPE[mi % TAPE.length] }}
                  >
                    2026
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
                      className="group absolute bg-white p-[1.2%] pb-[3%] shadow-[0_8px_20px_rgba(28,16,32,0.25)] transition hover:z-10 hover:scale-[1.02]"
                      style={{
                        left: `${s.x * 100}%`,
                        top: `${s.y * 100}%`,
                        width: `${s.w * 100}%`,
                        height: `${s.h * 100}%`,
                        transform: `rotate(${s.rot}deg)`,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute left-1/2 top-0 z-10 h-3 w-1/3 -translate-x-1/2 -translate-y-1/2 opacity-80"
                        style={{ background: TAPE[(mi + si) % TAPE.length] }}
                      />
                      {photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={photo.src} alt={photo.name} className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full w-full flex-col items-center justify-center gap-1 border-2 border-dashed border-fuchsia-300 bg-fuchsia-50 text-fuchsia-600">
                          <span className="text-xl font-black leading-none">+</span>
                          <span className="text-[10px] font-bold">Add photo</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={() => pickSeason(mi)}
                  className="h-10 rounded-full border border-zinc-300 px-4 text-sm font-bold dark:border-zinc-700"
                >
                  Add {slots.length} photos
                </button>
                <button
                  onClick={() => void downloadSeason(mi)}
                  disabled={!complete}
                  className="dumpday-gradient h-10 rounded-full px-4 text-sm font-bold text-white disabled:opacity-40"
                >
                  Download
                </button>
                {filled > 0 && (
                  <button
                    onClick={() => clearSeason(mi)}
                    className="text-xs font-bold text-zinc-500 underline"
                  >
                    Clear
                  </button>
                )}
                <span className="ml-auto text-xs font-semibold text-zinc-500">
                  {filled}/{slots.length}
                </span>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
