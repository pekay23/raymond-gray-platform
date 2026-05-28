import { useSyncExternalStore } from "react";

/**
 * Subscribes to the browser's online/offline events. Using useSyncExternalStore
 * (rather than useState + useEffect) keeps the value in sync with the external
 * navigator state without a setState-in-effect cascade, and is SSR-safe.
 */
function subscribe(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

const getSnapshot = () => navigator.onLine;
const getServerSnapshot = () => true; // assume online during SSR

export function useNetworkStatus() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
