"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, Check, Info, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { usePushNotifications } from "@/hooks/usePushNotifications";

/**
 * Settings card for managing browser/desktop/mobile push notifications.
 * Surfaces every permission state and lets the user opt in or out.
 */
export function PushNotificationCard() {
  const {
    isSupported,
    isConfigured,
    isSubscribed,
    permission,
    loading,
    ready,
    subscribe,
    unsubscribe,
  } = usePushNotifications();

  const handleEnable = async () => {
    const ok = await subscribe();
    if (ok) {
      toast.success("Subscribed to push notifications.");
    } else if (Notification.permission === "denied") {
      toast.error("Notifications are blocked in your browser settings.");
    } else {
      toast.error("Couldn't enable push notifications.");
    }
  };

  const handleDisable = async () => {
    const ok = await unsubscribe();
    if (ok) toast.success("Push notifications turned off on this device.");
    else toast.error("Couldn't turn off push notifications.");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Bell className="w-4 h-4" />
          Push Notifications
        </CardTitle>
        <CardDescription>
          Get alerts on this device — in your browser, desktop, or phone — even when the portal isn&apos;t open.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!ready ? (
          <div className="flex items-center gap-2 py-4">
            <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />
            <span className="text-sm text-muted-foreground">Checking status...</span>
          </div>
        ) : !isSupported ? (
          <InfoPanel
            title="Not available here"
            body="Push notifications require a supported browser with the app's service worker active. They don't run in local development — deploy or use a production build to enable them."
          />
        ) : !isConfigured ? (
          <InfoPanel
            title="Not configured"
            body="Push delivery isn't set up on the server yet (missing VAPID keys). Contact an administrator to enable it."
          />
        ) : permission === "denied" ? (
          <InfoPanel
            title="Notifications blocked"
            body="You've blocked notifications for this site. Re-enable them in your browser's site settings (the padlock icon in the address bar), then reload this page."
          />
        ) : isSubscribed ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-3">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Check className="size-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Subscribed to push notifications
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  You can manage all notifications on this settings page. Updates will arrive on this device.
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={handleDisable}
              disabled={loading}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
              Turn off on this device
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-lg border border-border/60 bg-muted/30 p-3">
              <Bell className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                When you enable this, your browser will ask for permission. After you allow it,
                you&apos;ll receive alerts for new work, requests, escalations, and system updates.
              </p>
            </div>
            <Button className="w-full gap-2" onClick={handleEnable} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bell className="w-4 h-4" />}
              Enable push notifications
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function InfoPanel({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-warning/20 bg-warning/10 p-3">
      <Info className="w-4 h-4 shrink-0 text-warning mt-0.5" />
      <div>
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="mt-1 text-xs text-muted-foreground">{body}</p>
      </div>
    </div>
  );
}
