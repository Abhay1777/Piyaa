"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Lock, Moon } from "lucide-react";
import { siteConfig, type NavId } from "@/data/siteConfig";
import { useProgress } from "@/hooks/useProgress";
import { MusicPlayer } from "./MusicPlayer";
import { cn } from "@/utils/cn";

export function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { isUnlocked, showToast, videoPlaying } = useProgress();

  const handleNavClick = (id: NavId, href: string) => {
    if (!isUnlocked(id)) {
      if (id === "letter") {
        showToast(
          isUnlocked("message")
            ? siteConfig.lockedLetterMessage
            : siteConfig.lockedMessage,
          "playful"
        );
      } else {
        showToast(siteConfig.lockedMessage, "playful");
      }
      return;
    }

    if (pathname !== href) {
      router.push(href);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-opacity duration-500 safe-top",
        videoPlaying ? "pointer-events-none opacity-0" : "opacity-100"
      )}
    >
      <div className="mx-auto max-w-5xl px-3 sm:px-6">
        <nav
          aria-label="Birthday sections"
          className="flex flex-col gap-1.5 rounded-2xl border border-moonlight/10 bg-[#0b1021]/72 px-3 py-2 shadow-[0_8px_30px_rgba(4,7,18,0.4)] backdrop-blur-md md:flex-row md:items-center md:justify-between md:gap-4 md:rounded-full md:px-4 md:py-2"
        >
          {/* Top row (mobile) / Left brand (desktop) */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleNavClick("birthday", "/")}
              className="flex shrink-0 items-center gap-2 rounded-full py-0.5 text-left transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne/60"
            >
              <Moon className="h-4 w-4 text-champagne" strokeWidth={1.65} />
              <span className="font-display text-[0.95rem] tracking-wide text-moonlight">
                {siteConfig.navBrand}
              </span>
            </button>

            <div className="flex items-center md:hidden">
              <MusicPlayer />
            </div>
          </div>

          {/* Menu links */}
          <div className="grid grid-cols-4 gap-1 md:flex md:items-center md:gap-1.5">
            {siteConfig.navItems.map((item) => {
              const unlocked = isUnlocked(item.id);
              const normalizedPath = pathname.replace(/\/+$/, "") || "/";
              const normalizedHref = item.href.replace(/\/+$/, "") || "/";
              const active = normalizedPath === normalizedHref;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id, item.href)}
                  aria-current={active ? "page" : undefined}
                  aria-disabled={!unlocked}
                  className={cn(
                    "group relative flex min-h-[30px] items-center justify-center gap-1 rounded-full px-1.5 py-1 text-[0.7rem] font-medium tracking-[0.01em] transition sm:px-3 sm:text-[0.78rem] md:min-h-[32px] md:px-3.5 md:text-[0.8rem]",
                    "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne/70",
                    active
                      ? "bg-champagne/16 text-champagne shadow-[inset_0_0_0_1px_rgba(232,206,154,0.35)]"
                      : unlocked
                      ? "text-moonlight/78 hover:bg-moonlight/8 hover:text-moonlight"
                      : "text-moonlight/42 hover:bg-moonlight/5 hover:text-moonlight/65"
                  )}
                >
                  {!unlocked && (
                    <Lock
                      className="h-2.5 w-2.5 shrink-0 opacity-75 sm:h-3 sm:w-3"
                      strokeWidth={2}
                    />
                  )}
                  <span className="truncate md:hidden">{item.shortLabel}</span>
                  <span className="hidden whitespace-nowrap md:inline">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Desktop right music toggle */}
          <div className="hidden shrink-0 items-center md:flex">
            <MusicPlayer />
          </div>
        </nav>
      </div>
    </header>
  );
}
