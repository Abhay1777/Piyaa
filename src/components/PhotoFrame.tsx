"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import { useProgress } from "@/hooks/useProgress";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

const seen = "piyaa-moonlight-seen-v2";
const clamp = (x: number) => Math.max(0, Math.min(1, x));
function smooth(x: number) {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
}

// Landmark curves in the supplied 931 × 963 portrait. Each stream follows
// its own curve and settles into the corresponding feature.
const contours = [
  "M585 0 Q534 253 274 385 Q176 427 89 435",
  "M550 0 C475 151 390 247 124 355",
  "M258 400 C363 586 487 708 660 743 Q788 775 929 539",
  "M433 283 Q535 320 651 199",
  "M818 192 Q860 238 930 219",
  "M423 174 Q552 70 661 158",
  "M837 136 Q879 96 930 88",
  "M811 96 Q822 166 860 85",
  "M789 238 C801 312 886 372 864 416 Q850 453 795 449",
  "M650 353 Q657 433 715 421 Q738 466 810 453",
  "M675 397 Q683 482 741 510",
  "M745 408 Q694 428 702 477",
  "M459 517 Q538 486 645 518 Q752 556 820 487",
  "M478 520 Q656 655 807 505",
  "M410 471 Q425 427 514 391",
  "M374 689 Q513 811 700 816",
];

function constellation(photo: HTMLImageElement, w: number, h: number) {
  const bounds = photo.getBoundingClientRect();
  const scale = Math.min(bounds.width / photo.naturalWidth, bounds.height / photo.naturalHeight);
  const dw = photo.naturalWidth * scale, dh = photo.naturalHeight * scale;
  const left = bounds.left + (bounds.width - dw) / 2;
  const top = bounds.top + (bounds.height - dh) / 2;
  const cols = w < 650 ? 110 : 150, rows = Math.round(cols * dh / dw);
  const sample = document.createElement("canvas");
  sample.width = cols;
  sample.height = rows;
  const ctx = sample.getContext("2d")!;
  ctx.drawImage(photo, 0, 0, cols, rows);
  const data = ctx.getImageData(0, 0, cols, rows).data;
  const step = dw / cols;
  const points = [];
  for (let i = 0; i < cols * rows; i++) {
    const light = data[i * 4] / 255;
    if (light < 0.085 || Math.random() > light * 1.9) continue;
    const x = ((i % cols) + Math.random()) * step;
    const y = (Math.floor(i / cols) + Math.random()) * dh / rows;
    points.push({ x: left+x, y: top+y, light, phase: Math.random()*6.28,
      delay: 1.7 + 2.4*Math.random() + (x/dw + y/dh)*0.55,
      size: step * (0.48 + light * 0.64) });
  }
  const streams = contours.map((d,index) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg","path");
    path.setAttribute("d",d);
    const length = path.getTotalLength();
    const count = Math.max(32, Math.ceil(length * 0.34));
    const nodes = Array.from({length:count},(_,i)=>{
      const p = path.getPointAtLength(length*i/count);
      return {x:left+p.x*scale,y:top+p.y*scale};
    });
    return { nodes, delay: 0.16 * (index % 6) + index*0.06, spin: index%2 ? -1 : 1 };
  });
  return {points,streams,step,span:Math.hypot(w,h)};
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
    let w = 0, h = 0, field: ReturnType<typeof constellation>;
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
      if (t >= 10) { finish(); return; }
      if (w !== layer.clientWidth || h !== layer.clientHeight) {
        w = layer.clientWidth;
        h = layer.clientHeight;
        if (!w || !h) { frame = requestAnimationFrame(draw); return; }
        const dpr = Math.min(1.6, window.devicePixelRatio || 1);
        layer.width = w * dpr;
        layer.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        field = constellation(img, w, h);
      }
      const reveal = smooth((t - 7.85) / 2.15);
      layer.style.opacity = String(1 - reveal);
      img.style.opacity = String(reveal);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const {points, streams, step, span} = field;
      function spark(x:number,y:number,size:number,alpha:number) {
        if (!ctx || x < -size || x > w+size || y < -size || y > h+size) return;
        ctx.globalAlpha = clamp(alpha);
        ctx.drawImage(glow,x-size/2,y-size/2,size,size);
      }
      // Different local rotations pull the scattered light into the photo.
      for (const p of points) {
        const k = smooth((t-p.delay)/3.3);
        const angle = p.phase + (p.x/w-0.48)*3*t + 0.85*Math.sin(t+p.y/h*5);
        const r = span*(1-k)*(0.32+0.21*Math.sin(p.phase*7+t*0.53));
        const x = p.x + Math.cos(angle)*r;
        const y = p.y + Math.sin(angle*1.19 + p.y/h)*r;
        spark(x,y,p.size*(1.45+1.35*k),
          (0.14+0.09*Math.cos(4*t+p.phase*8))*(1-k)+k*p.light);
      }
      for (const {nodes,delay,spin} of streams) {
        for (let i=0;i<nodes.length;i++) {
          const u=i/nodes.length;
          const age=t-delay-u*2.2;
          const k=smooth((age+0.6)/2.8);
          const travel=(1-k)*0.58;
          const q=nodes[Math.floor(u*(1-travel)*nodes.length)];
          const a=spin*(t*2.3+u*5.2)+delay*7;
          const r=span*(1-k)*(0.24+0.09*Math.sin(u*8+delay));
          const flicker=0.74+0.26*Math.cos(15*u-5*t);
          const intensity=(0.19+0.56*k)*flicker*(1-0.82*smooth((t-5.9)/2.3));
          spark(q.x+r*Math.cos(a),q.y+r*Math.sin(a),step*(3.6-1.85*k),intensity);
          if (i%19===0) spark(q.x+r*Math.cos(a),q.y+r*Math.sin(a),step*6,intensity*0.46);
        }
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
      <div aria-hidden className="absolute inset-0 scale-110 bg-cover bg-center blur-3xl transition-opacity duration-1000"
        style={{ backgroundImage: 'url("' + siteConfig.assets.photo + '")', opacity: done ? 0.38 : 0 }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={photo} src={siteConfig.assets.photo} alt="Priyaa smiling" onError={() => setFailed(true)}
        className="absolute left-0 top-0 h-[calc(100%-148px)] w-full object-contain opacity-0 landscape:left-[34%] landscape:h-full landscape:w-[66%]" style={{maskImage:"linear-gradient(to right,transparent,black 8%),linear-gradient(to top,transparent,black 9%)",maskComposite:"intersect"}} />
      <canvas aria-hidden ref={canvas} className="absolute inset-0 h-full w-full" />

      {done || failed ? (
        <div className="absolute inset-x-0 bottom-[max(1.5rem,calc((100dvh-103vw-72px)/4),env(safe-area-inset-bottom))] flex flex-col items-center gap-4 landscape:right-auto landscape:left-0 landscape:w-[34%] landscape:bottom-[35vh] landscape:px-2">
          <p className="font-handwriting text-[clamp(1.6rem,4vw,3rem)] text-champagne">Tu woh roshni hai…</p>
          <div className="flex items-center gap-3 max-[600px]:gap-1">
            {!reduced && !failed && <button aria-label="Replay lights" onClick={() => { setDone(false); setRun(n => n+1); }}
              className="rounded-full border border-white/45 bg-black/40 p-3"><RotateCcw size={18}/></button>}
            <button onClick={close} className="rounded-full bg-moonlight px-5 py-3 text-sm text-midnight">Continue →</button>
          </div>
        </div>
      ) : <button onClick={close} className="absolute left-4 top-[max(1rem,env(safe-area-inset-top))] rounded-full bg-black/40 px-4 py-2 text-xs text-white/80">Skip</button>}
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
