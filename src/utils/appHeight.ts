function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/**
 * The height the app shell should fill, in CSS px.
 *
 * An installed iOS app (black-translucent status bar + viewport-fit=cover) draws edge to edge, yet iOS can
 * report a shorter viewport — especially at launch or after returning from the background — leaving a blank
 * band under the footer. There the screen size is the true height. iOS doesn't swap screen.width/height on
 * rotation, so pick the dimension that matches the current orientation.
 */
function measureAppHeight(): number {
  const viewport = window.innerHeight;
  if (!isStandalone()) return viewport;
  const landscape = window.innerWidth > window.innerHeight;
  const screenHeight = landscape
    ? Math.min(window.screen.width, window.screen.height)
    : Math.max(window.screen.width, window.screen.height);
  return Math.max(viewport, screenHeight);
}

/** Keeps --app-height current: at launch, on resize/rotation, and whenever the app is reopened. */
export function syncAppHeight(): void {
  const root = document.documentElement;
  let frame = 0;
  const apply = () => root.style.setProperty('--app-height', `${measureAppHeight()}px`);
  // iOS settles the viewport a frame or two after these events fire.
  const schedule = () => {
    apply();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => requestAnimationFrame(apply));
  };

  apply();
  window.addEventListener('resize', schedule);
  window.addEventListener('orientationchange', schedule);
  window.addEventListener('pageshow', schedule);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') schedule();
  });
}
