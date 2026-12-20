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
npm run storybook        # component explorer at http://localhost:6006 (see Storybook below)
npm run build-storybook  # static Storybook in storybook-static/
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

## Storybook

[Storybook](https://storybook.js.org/) shows every UI component on its own, with interactive examples and docs.
Run `npm run storybook` and open http://localhost:6006.

- Each component has a **Docs** page explaining what it does and how it behaves, followed by its stories and a
  props table. Use the **Controls** panel to change props live, and **Actions** to see the callbacks a story fires.
- The **Theme** (System / Light / Dark) and **Palette** (Azure / Rosé / Noir) buttons in the toolbar restyle the
  stories the same way the in-app Appearance settings do.
- Stories live next to their component in `src/components/<Name>/stories/<Name>.stories.tsx`. Storybook uses the
  app's Vite config without the PWA plugin, so it never registers a service worker.

| Component | What it shows | Stories |
| --- | --- | --- |
| [AnchorRow](src/components/AnchorRow/stories/AnchorRow.stories.tsx) | Target time and goal fields; the time follows the 12/24-hour setting | Twelve Hour, Twenty Four Hour, Empty Goal |
| [BottomBar](src/components/BottomBar/stories/BottomBar.stories.tsx) | The **Add Step** button | Default |
| [ClockAlarmDialog](src/components/ClockAlarmDialog/stories/ClockAlarmDialog.stories.tsx) | Activity alarm times and the **Set alarms** handoff to Shortcuts | Set Alarms, Preview Only, No Activities |
| [ConfirmDialog](src/components/ConfirmDialog/stories/ConfirmDialog.stories.tsx) | Confirmation before destructive actions | Delete Schedule, Replace Data |
| [Icon](src/components/icons/stories/icons.stories.tsx) | The embedded Material Symbols icons | Default, Gallery |
| [Logo](src/components/Logo/stories/Logo.stories.tsx) | The OnTime mark, following the palette and theme | Default, Large, Sizes |
| [Modal](src/components/Modal/stories/Modal.stories.tsx) | The native `<dialog>` every dialog is built on | Center, Fullscreen |
| [QuickAdjustChips](src/components/QuickAdjustChips/stories/QuickAdjustChips.stories.tsx) | One-tap duration chips floating above a minutes field | Default, Custom Amounts |
| [ScheduleTable](src/components/ScheduleTable/stories/ScheduleTable.stories.tsx) | The activity list with reverse-time maths and drag-to-reorder | Default, With Live Step, Twenty Four Hour, Empty |
| [ScheduleTabs](src/components/ScheduleTabs/stories/ScheduleTabs.stories.tsx) | Switching between and reordering schedule versions | Default, Single Schedule, Untitled Schedule |
| [ScheduleToolbar](src/components/ScheduleToolbar/stories/ScheduleToolbar.stories.tsx) | Rename, duplicate and delete the current schedule | Default, Only Schedule, Untitled |
| [SettingsDialog](src/components/SettingsDialog/stories/SettingsDialog.stories.tsx) | All settings, from appearance to backups | Default, Customised |
| [StepRow](src/components/StepRow/stories/StepRow.stories.tsx) | One activity row, including swipe-to-delete on touch devices | Default, Live, Swipe To Delete, Twenty Four Hour, Unnamed |
| [SummaryBanner](src/components/SummaryBanner/stories/SummaryBanner.stories.tsx) | Start time, total, bedtime and **Calendar** | Morning Target, Evening Target, Twenty Four Hour, No Steps |
| [Toast](src/components/Toast/stories/Toast.stories.tsx) | Brief confirmations, optionally with Undo | Message, With Action, Interactive |
| [Tooltip](src/components/Tooltip/stories/Tooltip.stories.tsx) | Accessible hover and focus tooltips | Default, Descriptive, Disabled Trigger |
| [Tutorial](src/components/Tutorial/stories/Tutorial.stories.tsx) | The first-run tour, over the full app or on its own | Over The App, Standalone |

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
  When the on-screen keyboard covers the page, the activity panel scrolls to keep the minutes field visible.
- **Drag-and-drop** reordering via `@dnd-kit` (pointer, touch, and keyboard sensors).
- **Swipe to delete** — on touch devices rows have no ✕ button (it sat next to the minutes field and caused mis-taps);
  swipe a row left to reveal **Delete**, and tap anywhere else to close it.
- **Schedule versions** — tab bar with create, inline rename, 1-tap duplicate, and delete. Drag a schedule to
  reorder it (press and hold first on touch screens), or press Alt/Option + arrow keys on the selected tab.
- **Desktop workspace** — a schedule sidebar, activity list, and summary and target panels; the touch layout remains unchanged.
- **Tablet layout** — from 640 px wide (and on touch tablets of any width) the app fills the screen with wider gutters,
  a larger summary, Target and **Add Step** on one row, and Settings as a centred card.
- **Summary banner** — start time, total duration, and a **Calendar** button that exports an `.ics` calendar reminder.
  For morning targets (midnight to before noon) it also shows when to go to sleep: start time minus the recommended sleep.
- **iPhone alarms** — **Alarms** (iOS only) lists the next start time of each activity. **Set alarms** opens the
  **OnTime Alarms** shortcut through a `shortcuts://run-shortcut` link, passing the activities as JSON. For each
  activity the shortcut turns on a matching one-time Clock alarm or creates one, and leaves repeating alarms alone.
  **Install Shortcut** in the same dialog opens the shared iCloud link; it is always shown because a web page can't
  tell whether a shortcut is installed. The shortcut must keep that exact name. OnTime re-checks the times when you tap the button, and
  blocks days with a daylight-saving change or alarms that would ring before their activity. The shortcut stops if
  the time or time zone changed after the handoff; alarms it already set stay set.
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
  components/<Name>/       One folder per UI component: <Name>.tsx, its <Name>.css, and stories/ for Storybook
  styles/variables.css     Design tokens + dark mode (prefers-color-scheme)
  styles/global.css        Reset, iOS input sizing, overscroll handling
.storybook/               Storybook config, theme/palette toolbar and docs-page overrides
```

Regenerate PNG icons from `public/favicon.svg` with `npm run generate-pwa-assets`. The mark is a clock face forming the **O** of OnTime, with hands at 10 and 2 that double as a check mark.
