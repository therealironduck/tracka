import { useRegisterSW } from "virtual:pwa-register/vue";
import { readonly } from "vue";

const CHECK_INTERVAL = 60 * 60 * 1000;

let registration: ServiceWorkerRegistration | undefined;

// Outside the composable, so that the service worker is registered only once.
const { needRefresh: updateAvailable } = useRegisterSW({
  onRegisteredSW(_url, newRegistration) {
    if (!newRegistration) return;
    registration = newRegistration;

    // Browsers only look for updates when a page loads, but an installed app is often just resumed.
    setInterval(checkForUpdate, CHECK_INTERVAL);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") checkForUpdate();
    });
  },
  onRegisterError(error) {
    console.error(error);
  },
});

function checkForUpdate() {
  // Fails when offline. The next check tries again.
  registration?.update().catch(() => {});
}

/** Switches to the new version, which reloads the page. */
function update() {
  const waiting = registration?.waiting;
  if (!waiting) {
    // Another tab has already activated the new version.
    location.reload();
    return;
  }
  // Not left to the plugin, because it doesn't reload a page that was opened before the app was
  // first installed.
  navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), {
    once: true,
  });
  waiting.postMessage({ type: "SKIP_WAITING" });
}

/** Hides the prompt until the app is started again. */
function dismiss() {
  updateAvailable.value = false;
}

export function useAppUpdate() {
  return { updateAvailable: readonly(updateAvailable), update, dismiss };
}
