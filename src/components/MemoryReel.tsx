"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Play, RotateCcw, X } from "lucide-react";
import { useProgress } from "@/hooks/useProgress";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { withBasePath } from "@/utils/assetPath";

const holes = {backgroundImage:"radial-gradient(ellipse 2px 2px at center, #e8ce9a99 90%, transparent 100%)", backgroundSize:"12px 6px"};
const poster = (i:number) => withBasePath("/images/memory-" + i + ".webp");

export function MemoryReel({movie, onOpenChange}: {
  movie?: string;
  onOpenChange: (open:boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [ended, setEnded] = useState(false);
  const [error, setError] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const {setVideoPlaying, musicEnabled} = useProgress();
  const reduced = useReducedMotionSafe();

  useEffect(() => () => { setVideoPlaying(false); }, [setVideoPlaying]);

  function play() {
    const v = film.current;
    if (!v || !movie) return;
    if (!dialog.current?.open) {
      dialog.current?.showModal();
      onOpenChange(true);
    }
    if (v.error) v.load();
    setError(false);
    setEnded(false);
    v.currentTime = 0;
    setWaiting(true);
    void v.play().catch(() => {
      setWaiting(false);
      if (v.error) setError(true);
    });
  }

  function close() {
    film.current?.pause();
    setVideoPlaying(false);
    setWaiting(false);
    onOpenChange(false);
  }

  return (
    <div className="relative mx-auto max-w-[325px] py-3">
      <motion.button type="button" onClick={play} disabled={!movie}
        aria-label="Play our memories"
        initial={reduced ? false : {opacity:0,y:22,rotate:3}}
        animate={{opacity:1,y:0,rotate:-1.5}}
        transition={{duration:0.8,ease:"easeOut"}}
        className="group relative block w-full rounded-md focus-visible:outline-2 focus-visible:outline-champagne">
        <span className="relative block overflow-hidden rounded-md border border-champagne/40 bg-[#100f16] px-2 py-3 shadow-[0_8px_36px_#e8ce9a1f]">
          <span className="absolute inset-x-1 top-0.5 h-1.5" style={holes} />
          <span className="grid grid-cols-3 gap-1.5">
            {[1,3,6].map((i,n)=>
              <motion.img key={i} src={poster(i)} alt="" width={240} height={426}
                initial={reduced ? false : {opacity:0, scale:1.06}}
                animate={{opacity:1,scale:1}} transition={{delay:n*0.16,duration:0.6}}
                className="h-[105px] w-full rounded-[2px] object-cover object-[center_32%]" />
            )}
          </span>
          <span className="absolute inset-x-1 bottom-0.5 h-1.5" style={holes} />
        </span>
        <span className="mt-3 flex items-center justify-center gap-2.5 font-handwriting text-[1.6rem] leading-tight text-champagne">
          <span className="rounded-full border border-champagne/70 bg-champagne/15 p-2 transition group-hover:bg-champagne/30">
            <Play size={14} fill="currentColor" />
          </span>
          {movie ? "Yaad hai, Piyaa? ♡" : "Ek pal…"}
        </span>
      </motion.button>
      {ended && musicEnabled && <p className="mt-3 font-handwriting text-2xl text-champagne">Aur aise kitne saare pal abhi baaki hain…</p>}
      <dialog ref={dialog} onClose={close} aria-label="Memories with Piyaa"
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[#060815] text-moonlight backdrop:bg-midnight">
        <div className="flex h-full items-center justify-center bg-[radial-gradient(ellipse_at_center,#39293e_0%,#0c0c20_60%,#050611_100%)]">
          <div className="relative aspect-[478/850] w-[min(94vw,49dvh,478px)] overflow-hidden rounded-2xl border border-champagne/50 bg-black shadow-[0_0_70px_#edc28626]">
            <video ref={film} src={movie} poster={poster(1)} playsInline controls preload="auto"
              aria-label="Birthday memories" className="absolute inset-0 h-full w-full object-contain"
              onPlay={()=>setVideoPlaying(true)}
              onPause={()=>setVideoPlaying(false)}
              onPlaying={()=>setWaiting(false)}
              onWaiting={()=>setWaiting(true)}
              onCanPlay={()=>setWaiting(false)}
              onError={()=>{setError(true);setWaiting(false);setVideoPlaying(false);}}
              onEnded={()=>{setEnded(true);setWaiting(false);setVideoPlaying(false); if (musicEnabled) dialog.current?.close();}} />
            {waiting && !error && <span role="status" className="pointer-events-none absolute inset-x-0 top-1/2 text-center text-sm drop-shadow-lg">Loading…</span>}
            {(ended || error) && (
              <motion.div initial={reduced ? false : {opacity:0}} animate={{opacity:1}}
                transition={{duration:0.65}}
                className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-[#080a19]/90 px-6 text-center backdrop-blur-sm">
                <span className="text-xl text-champagne">✧ ♡ ✧</span>
                <p className="font-handwriting text-[clamp(1.6rem,4.6dvh,2.75rem)] leading-tight">
                  {error ? "Couldn’t load the video." : <>Aur aise kitne saare pal<br/>abhi baaki hain…</>}
                </p>
                <button type="button" onClick={play} className="inline-flex items-center gap-2 rounded-full border border-champagne/50 px-5 py-3 text-sm text-champagne">
                  <RotateCcw size={15}/>{error ? "Try again" : "Watch again"}
                </button>
                <button type="button" onClick={()=>dialog.current?.close()} className="text-sm text-moonlight/85">Back to the stars</button>
              </motion.div>
            )}
          </div>
        </div>
        <button type="button" aria-label="Close memories" onClick={()=>dialog.current?.close()}
          className="absolute right-3 top-[max(8px,env(safe-area-inset-top))] grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-black/65">
          <X size={19} />
        </button>
      </dialog>
    </div>
  );
}
