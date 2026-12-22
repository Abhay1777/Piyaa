"use client";

import { useEffect, useState } from "react";

type AssetStatus = "checking" | "available" | "missing";

export function useMediaAvailability(url: string): AssetStatus {
  const [status, setStatus] = useState<AssetStatus>("checking");

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    fetch(url, { method: "HEAD", signal: controller.signal, cache: "no-store" })
      .then((res) => {
        if (!cancelled) {
          const contentType = res.headers.get("content-type") ?? "";
          // Ensure Next.js didn't return an HTML 404 page with 200
          const looksLikeHtml = contentType.includes("text/html");
          setStatus(res.ok && !looksLikeHtml ? "available" : "missing");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("missing");
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [url]);

  return status;
}
