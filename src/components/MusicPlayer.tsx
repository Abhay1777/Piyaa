"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownUp, Music2, X } from "lucide-react";
import { useProgress } from "@/hooks/useProgress";

const short = "TO4nGSvbMig";
type Player = {
  playVideo(): void;
  pauseVideo(): void;
  getPlayerState(): number;
  destroy(): void;
};
type YouTube = {
  Player: new (el: HTMLIFrameElement, options: {
    events: { onReady(): void; onStateChange(e: { data:number }):void;
      onAutoplayBlocked():void; onError():void };
  }) => Player;
};
type Host = Window & { YT?: YouTube; onYouTubeIframeAPIReady?: () => void };

export function MusicPlayer() {
  const {musicEnabled,setMusicEnabled} = useProgress();
  return <button type="button" onClick={() => setMusicEnabled(!musicEnabled)}
    aria-expanded={musicEnabled} aria-label={musicEnabled ? "Close music" : "Play music"}
    className="inline-flex items-center gap-1.5 rounded-full border border-champagne/35 bg-midnight/70 px-3 py-1 text-xs text-champagne">
    <Music2 size={14}/> Music
  </button>;
}

// Only one iframe lives in the persistent layout, even when the nav changes size.
export function MusicDock() {
  const { musicEnabled, setMusicEnabled, videoPlaying, showIntro } = useProgress();
  const mount = useRef<HTMLDivElement>(null);
  const [top,setTop] = useState(false);
  const [fallback,setFallback] = useState(false);
  const [blocked,setBlocked] = useState(false);
  const [covered,setCovered] = useState(false);
  const sync = useRef<() => void>(()=>{});
  const busy = useRef(false);

  useEffect(()=>{
    busy.current = videoPlaying || showIntro;
    sync.current();
  },[videoPlaying, showIntro]);

  useEffect(() => {
    const node = mount.current;
    if (!musicEnabled || !node) return;
    const host = window as Host;
    let player: Player | undefined;
    let disposed = false, ready = false, resume = false;
    let suspended = false;
    setFallback(false);
    setBlocked(false);
    const iframe = document.createElement("iframe");
    const params = new URLSearchParams({
      enablejsapi:"1", origin:location.origin, playsinline:"1", loop:"1", playlist:short,
      controls:"1", rel:"0",
    });
    iframe.title = "Piyaa’s song on YouTube";
    iframe.width = "100%";
    iframe.height = "200";
    iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.src = "https://www.youtube.com/embed/" + short + "?" + params;
    node.replaceChildren(iframe);

    function reconcile() {
      if (disposed) return;
      const pause = busy.current || document.hidden || !!document.querySelector("dialog[open]") ||
        Array.from(document.querySelectorAll("video")).some(v=>!v.paused && !v.ended);
      setCovered(pause);
      if (!ready || !player || pause === suspended) return;
      suspended = pause;
      if (pause) {
        const state = player.getPlayerState();
        resume = state === 1 || state === 3;
        player.pauseVideo();
      } else if (resume) {
        resume = false;
        player.playVideo();
      }
    }
    sync.current = reconcile;
    const watch = new MutationObserver(reconcile);
    watch.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["open"]});
    document.addEventListener("visibilitychange",reconcile);
    const events = ["play","pause","ended"];
    events.forEach(name=>document.addEventListener(name,reconcile,true));
    reconcile();

    const timer = window.setTimeout(()=>{ if (!ready) setFallback(true); },12000);
    function attach() {
      if (disposed || player || !host.YT?.Player) return;
      player = new host.YT.Player(iframe,{events:{
        onReady() {
          if (disposed) return;
          ready = true;
          setFallback(false);
          reconcile();
          if (!suspended) player?.playVideo();
        },
        onStateChange({data}) {
          if (disposed) return;
          if (data === 1) {
            setBlocked(false);
            if (suspended) player?.pauseVideo();
          }
        },
        onAutoplayBlocked() { if (!disposed) setBlocked(true); },
        onError() { if (!disposed) setFallback(true); },
      }});
    }
    host.onYouTubeIframeAPIReady = attach;
    if (host.YT?.Player) attach();
    else if (!document.getElementById("piyaa-yt")) {
      const script = document.createElement("script");
      script.id = "piyaa-yt";
      script.src = "https://www.youtube.com/iframe_api";
      script.onerror = () => {script.remove(); if (!disposed) setFallback(true);};
      document.head.appendChild(script);
    }
    return () => {
      disposed = true;
      clearTimeout(timer);
      watch.disconnect();
      events.forEach(name=>document.removeEventListener(name,reconcile,true));
      document.removeEventListener("visibilitychange",reconcile);
      if (host.onYouTubeIframeAPIReady === attach) delete host.onYouTubeIframeAPIReady;
      sync.current = ()=>{};
      player?.destroy();
      node.replaceChildren();
    };
  },[musicEnabled]);

  if (!musicEnabled) return null;
  return (
    <aside aria-label="YouTube music" hidden={covered}
      className={`fixed left-2 z-50 w-[224px] max-w-[calc(100vw-16px)] rounded-2xl border border-champagne/35 bg-[#0b1021] p-1.5 text-moonlight shadow-2xl md:left-5 md:w-[300px] ${top ? "top-[min(6rem,15vh)]" : "bottom-[max(.75rem,env(safe-area-inset-bottom))]"}`}>
      <div className="flex items-center gap-2 px-1 pb-1 text-xs text-champagne">
        <span className="mr-auto">{blocked ? "Tap ▶ to play" : "For Piyaa ♡"}</span>
        <button onClick={()=>setTop(t=>!t)} aria-label="Move music player" className="p-2"><ArrowDownUp size={15}/></button>
        <button onClick={()=>setMusicEnabled(false)} aria-label="Stop music" className="p-2"><X size={16}/></button>
      </div>
      <div ref={mount} className="h-[200px] bg-black" />
      {fallback && <a className="block py-2 text-center text-xs underline" target="_blank" rel="noopener noreferrer"
        href={"https://www.youtube.com/shorts/"+short}>Open song on YouTube ↗</a>}
    </aside>
  );
}
