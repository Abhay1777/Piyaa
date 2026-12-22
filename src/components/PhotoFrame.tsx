"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import { useProgress } from "@/hooks/useProgress";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

const seen = "piyaa-moonlight-seen";
const clamp = (x: number) => Math.max(0, Math.min(1, x));
function smooth(x: number) {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
}

// Match the crop of the final photograph, including the right-aligned face.
function constellation(photo: HTMLImageElement, w: number, h: number) {
  const sample = document.createElement("canvas");
  const step = Math.sqrt(w * h / (w < 650 ? 10800 : 19000));
  const cols = sample.width = Math.ceil(w / step);
  const rows = sample.height = Math.ceil(h / step);
  const ctx = sample.getContext("2d")!;
  const scale = Math.max(w / photo.naturalWidth, h / photo.naturalHeight);
  const dw = photo.naturalWidth * scale, dh = photo.naturalHeight * scale;
  ctx.scale(cols / w, rows / h);
  ctx.drawImage(photo, (w - dw) * 0.89, (h - dh) * 0.19, dw, dh);
  const data = ctx.getImageData(0, 0, cols, rows).data;
  const points = [];
  for (let i = 0; i < cols * rows; ++i) {
    const light = data[i * 4] / 255;
    if (light < 0.1 || Math.random() > light * 1.65) continue;
    const x = ((i % cols) + 0.5) * w / cols;
    const y = (Math.floor(i / cols) + 0.5) * h / rows;
    const radius = Math.sqrt(Math.random());
    const arm = i % 5;
    points.push({ x, y, light, radius,
      angle: arm * Math.PI * 0.4 + radius * 4.5 + (Math.random() - 0.5) * 0.55,
      delay: Math.random() * 1.6 + radius * 0.65,
      size: step * (0.22 + light * 0.74),
    });
  }
  return points;
}

function Portrait({ close }: { close: () => void }) {
  const modal = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const reduced = useReducedMotionSafe();
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const node = modal.current!;
    node.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      node.close();
      document.body.style.overflow = before;
    };
  }, []);

  useEffect(() => {
    const img = photo.current!, layer = canvas.current!;
    const ctx = layer.getContext("2d");
    const finish = () => {
      img.style.opacity = "1";
      layer.style.opacity = "0";
      setDone(true);
    };
    if (reduced || !ctx) { finish(); return; }
    img.style.opacity = "0";
    layer.style.opacity = "1";
    let cancelled = false, frame = 0, start = 0, previous = 0;
    let w = 0, h = 0, points: ReturnType<typeof constellation> = [];
    const glow = document.createElement("canvas");
    glow.width = glow.height = 40;
    const g = glow.getContext("2d")!;
    const gradient = g.createRadialGradient(20, 20, 0, 20, 20, 20);
    gradient.addColorStop(0, "#fffef3");
    gradient.addColorStop(0.18, "#ffe5a9");
    gradient.addColorStop(0.4, "rgba(255,186,95,.4)");
    gradient.addColorStop(1, "rgba(255,174,74,0)");
    g.fillStyle = gradient;
    g.fillRect(0, 0, 40, 40);
    function draw(now: number) {
      if (cancelled || !ctx) return;
      if (!start) start = now;
      if (document.hidden) {
        start += now - previous;
      } else if (previous && now - previous > 250) {
        start += now - previous - 50;
      }
      previous = now;
      const t = (now - start) / 1000;
      if (t >= 8) { finish(); return; }
      if (w !== layer.clientWidth || h !== layer.clientHeight) {
        w = layer.clientWidth;
        h = layer.clientHeight;
        if (!w || !h) { frame = requestAnimationFrame(draw); return; }
        const dpr = Math.min(1.6, window.devicePixelRatio || 1);
        layer.width = w * dpr;
        layer.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        points = constellation(img, w, h);
      }
      const reveal = smooth((t - 6.05) / 1.95);
      layer.style.opacity = String(1 - reveal);
      img.style.opacity = String(reveal);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const span = Math.hypot(w, h) * 0.57;
      for (const p of points) {
        const k = smooth((t - 1.55 - p.delay) / 2.85);
        const theta = p.angle + t * (1.55 - p.radius * 0.58);
        const r = span * p.radius * (1 - 0.68 * smooth(t / 4.6));
        const x = (w / 2 + Math.cos(theta) * r) * (1 - k) + p.x * k;
        const y = (h / 2 + Math.sin(theta) * r) * (1 - k) + p.y * k;
        if (x < -10 || x > w + 10 || y < -10 || y > h + 10) continue;
        const size = p.size * (2.2 + 0.35 * k);
        ctx.globalAlpha = (0.22 + 0.78 * smooth(t / 1.2)) *
          ((0.48 + 0.22 * Math.sin(p.angle * 29 + t * 3)) * (1 - k) + k * p.light);
        ctx.drawImage(glow, x - size / 2, y - size / 2, size, size);
      }
      frame = requestAnimationFrame(draw);
    }
    img.decode().then(() => {
      if (!cancelled) frame = requestAnimationFrame(draw);
    }).catch(() => { if (!cancelled) finish(); });
    return () => { cancelled = true; cancelAnimationFrame(frame); };
  }, [reduced, run]);

  return (
    <dialog ref={modal} aria-label="Priyaa in starlight" onCancel={close}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[#050612] p-0 text-moonlight backdrop:bg-midnight">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={photo} src={siteConfig.assets.photo} alt="Priyaa smiling" onError={() => setFailed(true)}
        className="absolute inset-0 h-full w-full object-cover opacity-0" style={{objectPosition:"89% 19%"}} />
      <canvas aria-hidden ref={canvas} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent landscape:bg-gradient-to-r" />
      {done || failed ? (
        <div className="absolute inset-x-0 bottom-[max(2rem,env(safe-area-inset-bottom))] flex flex-col items-center gap-4 landscape:right-auto landscape:left-[8vw] landscape:bottom-[15vh]">
          <p className="font-handwriting text-4xl text-champagne sm:text-5xl">Tu woh roshni hai…</p>
          <div className="flex items-center gap-3">
            {!reduced && !failed && <button aria-label="Replay lights" onClick={() => { setDone(false); setRun(n => n+1); }}
              className="rounded-full border border-white/45 bg-black/40 p-3"><RotateCcw size={18}/></button>}
            <button onClick={close} className="rounded-full bg-moonlight px-7 py-3 text-sm text-midnight">Continue →</button>
          </div>
        </div>
      ) : <button onClick={close} className="absolute right-5 top-[max(1.5rem,env(safe-area-inset-top))] rounded-full bg-black/40 px-4 py-2 text-xs text-white/80">Skip</button>}
    </dialog>
  );
}

export function PhotoFrame() {
  const { hydrated, showIntro } = useProgress();
  const [open, setOpen] = useState(false);
  const gift = useRef(false);
  useEffect(() => {
    if (!hydrated) return;
    if (showIntro) { gift.current = true; return; }
    try { if (!gift.current && sessionStorage.getItem(seen)) return; } catch {}
    const timer = window.setTimeout(() => setOpen(true), gift.current ? 550 : 0);
    return () => window.clearTimeout(timer);
  }, [hydrated, showIntro]);
  function close() {
    try { sessionStorage.setItem(seen, "1"); } catch {}
    setOpen(false);
  }
  return (
    <>
      <button onClick={() => setOpen(true)} className="relative overflow-hidden rounded-full border border-champagne/50 bg-midnight px-7 py-3 font-emotional text-xl text-champagne">
        <RotateCcw className="mr-2 inline" size={17}/>Replay the lights
      </button>
      {open && <Portrait close={close} />}
    </>
  );
}
