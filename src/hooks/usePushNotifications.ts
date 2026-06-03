"use client";

/**
 * Browser push notification subscription lifecycle.
 *
 * Handles support detection, the OS/browser permission prompt, subscribing via
 * the active service worker's PushManager, and syncing the subscription with
 * `/api/notifications/push`. Works across browsers, desktop and mobile.
 *
 * Note: the service worker is only registered in production builds (serwist is
 * disabled in dev — see next.config.ts), so `isSupported` will be false in `dev`.
 */
import { useCallback, useEffect, useRef, useState } from "react";

type PermissionState = "default" | "granted" | "denied" | "unsupported";

interface PushState {
  /** Browser supports SW + Push + Notifications and SW is registered. */
  isSupported: boolean;
  /** Server has VAPID keys configured. */
  isConfigured: boolean;
  /** This device currently has an active, server-known subscription. */
  isSubscribed: boolean;
  permission: PermissionState;
  loading: boolean;
  /** Initial bootstrap finished. */
  ready: boolean;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function usePushNotifications() {
  const [state, setState] = useState<PushState>({
    isSupported: false,
    isConfigured: false,
    isSubscribed: false,
    permission: "default",
    loading: false,
    ready: false,
  });
  const publicKeyRef = useRef<string | null>(null);

  const bootstrap = useCallback(async () => {
    const supported =
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window;

    if (!supported) {
      setState((s) => ({
        ...s,
        isSupported: false,
        permission: "unsupported",
        ready: true,
      }));
      return;
    }

    try {
      const res = await fetch("/api/notifications/push");
      const data = res.ok
        ? await res.json()
        : { configured: false, publicKey: null, subscribed: false };
      publicKeyRef.current = data.publicKey ?? null;

      // The SW may not be registered yet (e.g. dev). Guard the lookup.
      let hasLocalSub = false;
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        const sub = await registration.pushManager.getSubscription();
        hasLocalSub = !!sub;
      }

      setState((s) => ({
        ...s,
        isSupported: !!registration,
        isConfigured: !!data.configured && !!data.publicKey,
        // Trust the server as source of truth, but require a live local sub too.
        isSubscribed: !!data.subscribed && hasLocalSub,
        permission: Notification.permission as PermissionState,
        ready: true,
      }));
    } catch {
      setState((s) => ({ ...s, ready: true }));
    }
  }, []);

  useEffect(() => {
    // bootstrap() may setState synchronously on the unsupported path before awaiting.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void bootstrap();
  }, [bootstrap]);

  const subscribe = useCallback(async (): Promise<boolean> => {
    if (!publicKeyRef.current) return false;
    setState((s) => ({ ...s, loading: true }));
    try {
      const permission = await Notification.requestPermission();
      setState((s) => ({ ...s, permission: permission as PermissionState }));
      if (permission !== "granted") {
        setState((s) => ({ ...s, loading: false }));
        return false;
      }

      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          // Cast: our Uint8Array is backed by a plain ArrayBuffer, but the DOM
          // lib types want the stricter BufferSource shape.
          applicationServerKey: urlBase64ToUint8Array(
            publicKeyRef.current
          ) as BufferSource,
        });
      }

      const json = subscription.toJSON();
      const res = await fetch("/api/notifications/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpoint: json.endpoint,
          keys: json.keys,
        }),
      });
      if (!res.ok) throw new Error("Failed to save subscription");

      setState((s) => ({ ...s, isSubscribed: true, loading: false }));
      return true;
    } catch (error) {
      console.error("[Push] subscribe failed:", error);
      setState((s) => ({ ...s, loading: false }));
      return false;
    }
  }, []);

  const unsubscribe = useCallback(async (): Promise<boolean> => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        const endpoint = subscription.endpoint;
        await subscription.unsubscribe();
        await fetch("/api/notifications/push", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint }),
        });
      }
      setState((s) => ({ ...s, isSubscribed: false, loading: false }));
      return true;
    } catch (error) {
      console.error("[Push] unsubscribe failed:", error);
      setState((s) => ({ ...s, loading: false }));
      return false;
    }
  }, []);

  return { ...state, subscribe, unsubscribe, refresh: bootstrap };
}
