function isInstalled(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    // iOS Safari home-screen apps don't match the media query in older versions.
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

async function requestPersistence(): Promise<void> {
  if (!navigator.storage?.persist) return;
  try {
    if (await navigator.storage.persisted()) return;
    await navigator.storage.persist();
  } catch {
    // Not fatal: data still lives in localStorage, it's just evictable under storage pressure.
  }
}

/**
 * Asks the browser to exempt this origin's storage (including localStorage) from
 * automatic eviction. Only requested once installed, because Firefox shows a
 * permission prompt for it and an unprompted request in a normal tab is intrusive.
 */
export function setupPersistentStorage(): void {
  if (isInstalled()) {
    void requestPersistence();
  } else {
    window.addEventListener('appinstalled', () => void requestPersistence(), { once: true });
  }
}
