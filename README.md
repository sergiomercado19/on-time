# OnTime

A mobile-first PWA that builds your schedule **backwards** from when you need to arrive.
Set a target (e.g. *Arrive at Office · 8:00 AM*), list your activities, and OnTime tells you when to start.

## Quick start

```sh
npm install
npm run dev      # http://localhost:5173 (service worker enabled in dev)
npm run build    # type-check + production build with Workbox precache
npm run preview  # serve the production build
npm test         # unit tests for the reverse-time math
```

### Starting data

- **Dev** (`npm run dev`): the first launch on an origin is seeded with sample schedules
  ([`src/data/seed.ts`](src/data/seed.ts)), and Settings offers **Reset to sample data** to get them back.
- **Production** (`npm run build`): a fresh install starts with one schedule containing a few example steps, and Settings offers
  **Erase all data** instead. The sample data isn't included in the production bundle.

Both live in [`src/data/initialState.ts`](src/data/initialState.ts), switched on `import.meta.env.DEV`.
Saved data is per origin (scheme + host + port), so `npm run preview` on its own port behaves like a fresh install.

To test on a phone on the same network, run `npm run dev -- --host`. `crypto.randomUUID`
needs a secure context, so the app includes a fallback for plain-http LAN testing.

## Deploying to GitHub Pages

[`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) tests, builds and publishes the app on
every push to `master` (or manually from the Actions tab) to `https://<owner>.github.io/<repo>/`.

1. In the repo, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions** (one time).
2. Push to `master`. The deployed URL appears on the workflow run and under **Settings → Pages**.

The site is served from a subpath, so the workflow passes it to Vite as `BASE_PATH` (e.g. `/on-time/`). Asset URLs,
the PWA manifest's `start_url`/`scope` and the service worker scope all follow it. To reproduce locally:

```sh
BASE_PATH=/on-time/ npm run build && npx vite preview --base /on-time/
```

## Features

- **Reverse calculation** — each step starts `durationMins` before the step below it; the bottom step subtracts
  from the pinned anchor time. Times wrap with `((mins % 1440) + 1440) % 1440`, so schedules can cross midnight.
- **3-column table** — 12-hour start time with drag handle, inline-editable activity name, and a numeric
  duration field (`inputMode="numeric"`, no spinners) with floating `−5m / +5m / +10m` chips while focused.
- **Drag-and-drop** reordering via `@dnd-kit` (pointer, touch, and keyboard sensors).
- **Swipe to delete** — on touch devices rows have no ✕ button (it sat next to the minutes field and caused mis-taps);
  swipe a row left to reveal **Delete**, and tap anywhere else to close it.
- **Schedule versions** — tab bar with create, inline rename, 1-tap duplicate, and delete.
- **Summary banner** — start time, total duration, and a **Remind me** button that exports an `.ics` calendar reminder.
  For morning targets (midnight to before noon) it also shows when to go to sleep: start time minus the recommended sleep.
- **Live Now** — checks the clock every 15 s and highlights the step in progress.
- **Settings** (gear, top right) — colour palette (Noir / Rosé / Azure), theme (System / Light / Dark), 12- or 24-hour time, default step duration,
  quick-adjust chip amounts, reminder alert lead time, recommended sleep (6–10 h, default 8 h), and backup export / import / reset.
- **Offline-first PWA** — `vite-plugin-pwa` manifest (`display: standalone`) and Workbox precaching.
- All state persists to `localStorage` (`ontime:state:v1`); see [Starting data](#starting-data) for the first launch.
  Once installed, the app requests [persistent storage](https://developer.mozilla.org/docs/Web/API/StorageManager/persist)
  so the browser won't evict it under storage pressure, and open windows (installed app + browser tab) stay in sync.
  On iOS, the home-screen app has its own storage, separate from Safari, so data entered in a Safari tab won't carry over.

## Project layout

```
src/
  types.ts                 Data model
  utils/time.ts            Reverse-time math, formatting, live-step detection
  utils/ics.ts             .ics reminder export
  hooks/useAppState.ts     State + actions, persisted via useLocalStorage
  hooks/useNow.ts          15-second clock tick
  hooks/useKeyboardInset.ts  Positions quick-adjust chips above the iOS keyboard
  components/<Name>/       One folder per UI component: <Name>.tsx and its <Name>.css
  styles/variables.css     Design tokens + dark mode (prefers-color-scheme)
  styles/global.css        Reset, iOS input sizing, overscroll handling
```

Regenerate PNG icons from `public/favicon.svg` with `npm run generate-pwa-assets`. The mark is a clock face forming the **O** of OnTime, with hands at 10 and 2 that double as a check mark.
