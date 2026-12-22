"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { siteConfig } from "@/data/siteConfig";

const Clip = createContext<{ url?: string; percent: number }>({ percent: 0 });
export const useClip = () => useContext(Clip);

// The root layout stays mounted across the intro, cake and quiz. Keep a
// single download alive, including during client-side page transitions.
export function ClipProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ url?: string; percent: number }>({ percent: 0 });
  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;
    let localUrl: string | undefined;
    const network = (navigator as Navigator & {
      connection?: { saveData?: boolean; downlink?: number; effectiveType?: string };
    }).connection;
    const compact = matchMedia("(max-width: 900px), (pointer: coarse)").matches ||
      network?.saveData || (network?.downlink ?? 10) < 2 ||
      /2g|3g/.test(network?.effectiveType ?? "");
    const path = compact ? siteConfig.assets.mobileVideo : siteConfig.assets.video;
    let timer: number;
    // Time out stalled transfers only, never an active slow download.
    function watch() {
      clearTimeout(timer);
      timer = window.setTimeout(() => controller.abort(), 15000);
    }
    async function prepare() {
      try {
        watch();
        const res = await fetch(path, { signal: controller.signal });
        if (!res.ok) throw new Error("Video unavailable");
        const size = Number(res.headers.get("Content-Length"));
        const reader = res.body?.getReader();
        const parts: BlobPart[] = [];
        if (reader) {
          let received = 0;
          let previous = 0;
          while (!disposed) {
            const chunk = await reader.read();
            if (chunk.done) break;
            watch();
            parts.push(new Uint8Array(chunk.value));
            received += chunk.value.length;
            const percent = size ? Math.min(99, Math.floor(100 * received / size)) : 0;
            if (percent >= previous + 5 && !disposed) {
              previous = percent;
              setState({ percent });
            }
          }
        } else {
          parts.push(await res.blob());
        }
        if (disposed) return;
        localUrl = URL.createObjectURL(new Blob(parts, { type: "video/mp4" }));
        setState({ url: localUrl, percent: 100 });
      } catch {
        if (!disposed) setState({ url: siteConfig.assets.video, percent: 0 });
      } finally {
        clearTimeout(timer);
      }
    }
    void prepare();
    return () => {
      disposed = true;
      clearTimeout(timer);
      controller.abort();
      if (localUrl) URL.revokeObjectURL(localUrl);
    };
  }, []);
  return <Clip.Provider value={state}>{children}</Clip.Provider>;
}
