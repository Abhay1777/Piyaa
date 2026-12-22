# For My Piyaa 🤍

A handcrafted, deeply personal interactive birthday website made for **Priyaa** by **Abhay**.

**Theme:** *You Are The Light* — the moon is beautiful because of its light, and she is that light.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Adding Your Personal Media

Drop your files into the `public/` folder using the exact names below (no code changes needed — fallbacks automatically disappear when files are added):

| Asset | Path | Notes |
| --- | --- | --- |
| Photograph | `public/images/priya.jpg` | Portrait (`4:5`) or square works best; `object-cover object-top` prevents cropping her face |
| Cutout Reveal PNG | `public/images/bluep.png` | Transparent PNG body cutout revealed between Card 6 & Card 7 (no frame/card/background) |
| Dancing Cat GIF | `public/cat.gif` | Original animation and transparency are preserved |
| Birthday Video | `public/videos/birthday.mp4` | Supports both portrait and landscape; uses custom HTML5 controls |
| Video Poster (optional) | `public/images/video-cover.jpg` | Shown before playback begins |
| Background Music (optional) | `public/audio/music.mp3` | Control hides automatically when missing; never autoplays before interaction |

> **Privacy note:** Anything placed inside `public/` becomes publicly accessible at its URL once deployed. The site includes `noindex, nofollow` metadata and zero analytics/trackers, and the playful birthday quiz is **not** real authentication or security.

## Customizing Text & Messages

All editable content lives under `src/data/`:

- `src/data/siteConfig.ts` — names, paths, intro lines, cake copy, cat speech bubbles, Easter eggs, locked messages
- `src/data/quiz.ts` — security quiz questions, options, reactions, heart mini-game text
- `src/data/messages.ts` — all 16 swipeable story cards & sky brightness/warmth values
- `src/data/letter.ts` — envelope label, final letter paragraphs, signature, P.S., celebration copy

## Scripts

```bash
npm run dev        # Start development server
npm run typecheck  # Run TypeScript validation
npm run lint       # Run ESLint checks
npm run build      # Build for production
npm run start      # Run production server locally
```

## Deploying to Vercel

1. Push this project to a private GitHub repository.
2. Import the repository in [Vercel](https://vercel.com).
3. Keep the default Next.js build settings (`npm run build`).
4. Add your personal media files to `public/` before deploying.
5. Click **Deploy**.
