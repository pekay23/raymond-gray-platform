"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Building,
  Car,
  CheckCircle,
  ChevronRight,
  Clock,
  FileText,
  HardDrive,
  Inbox,
  Loader2,
  Search,
  TrendingUp,
  User,
  X,
  LogOut,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { toast } from "sonner";
import type { NavItem, PortalConfig } from "./portal-config";
import { ThemeToggle } from "./ThemeToggle";

interface PortalHeaderProps {
  /** Retained for compatibility; the mobile menu now opens from the bottom-nav "More". */
  onMenuClick?: () => void;
  config: PortalConfig;
  isImpersonating?: boolean;
  userName?: string;
}

interface Notification {
  id: string;
  type: string;
  title: string;
  message?: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

interface SearchResult {
  id: string | number;
  type: "INQUIRY" | "VEHICLE" | "USER" | "COMPANY" | "EQUIPMENT" | "TASK";
  title: string;
  subtitle: string;
  url: string;
}

function getNotificationIcon(type: string) {
  switch (type) {
    case "TASK":
      return Clock;
    case "CONFIRMATION":
      return CheckCircle;
    case "REQUEST":
      return AlertCircle;
    default:
      return TrendingUp;
  }
}

function getNotificationColor(type: string) {
  switch (type) {
    case "TASK":
      return "bg-warning/10 text-warning";
    case "CONFIRMATION":
      return "bg-primary/10 text-primary";
    case "REQUEST":
      return "bg-destructive/10 text-destructive";
    default:
      return "bg-info/10 text-info";
  }
}

const RESULT_ICONS: Record<string, React.ElementType> = {
  VEHICLE: Car,
  USER: User,
  COMPANY: Building,
  EQUIPMENT: HardDrive,
  TASK: Clock,
};

function formatNotificationTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PortalHeader({ config, isImpersonating, userName }: PortalHeaderProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showCommand, setShowCommand] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  const push = usePushNotifications();
  const showPushPrompt =
    push.ready &&
    push.isSupported &&
    push.isConfigured &&
    !push.isSubscribed &&
    push.permission !== "denied";

  // Root (top-level nav) destinations don't get a back button; every other
  // sub-page (new/[id]/detail) does. Keeps "back" available on all portal
  // pages without editing each one.
  const isRootPage = useMemo(() => {
    const roots = new Set<string>([config.dashboardPath, config.settingsPath]);
    config.navSections.forEach((section) => section.items.forEach((item) => roots.add(item.href)));
    return roots.has(pathname);
  }, [config, pathname]);
  const showBack = !isRootPage && pathname.split("/").filter(Boolean).length > 1;

  const navItems = useMemo(
    () =>
      config.navSections.flatMap((section) =>
        section.items.map((item) => ({
          ...item,
          section: section.label ?? config.portalName,
        }))
      ),
    [config.navSections, config.portalName]
  );

  const filteredNavItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return navItems.slice(0, 6);

    return navItems
      .filter((item) =>
        `${item.label} ${item.section}`.toLowerCase().includes(query)
      )
      .slice(0, 6);
  }, [navItems, searchQuery]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setShowCommand(true);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!showCommand) {
      const delay = window.setTimeout(() => {
        setSearchQuery("");
        setSearchResults([]);
        setIsSearching(false);
      }, 0);
      return () => window.clearTimeout(delay);
    }
  }, [showCommand]);

  useEffect(() => {
    const query = searchQuery.trim();
    if (!isAdmin || query.length < 2) {
      const delay = window.setTimeout(() => setSearchResults([]), 0);
      return () => window.clearTimeout(delay);
    }

    const delayDebounce = window.setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/admin/universal-search?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results || []);
        }
      } catch (error) {
        console.error("Universal search failed", error);
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => window.clearTimeout(delayDebounce);
  }, [searchQuery, isAdmin]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch("/api/notifications");
        if (res.ok) {
          setNotifications(await res.json());
        }
      } catch (error) {
        console.error("Failed to fetch notifications", error);
      }
    };

    fetchNotifications();
    const interval = window.setInterval(fetchNotifications, 30000);
    return () => window.clearInterval(interval);
  }, []);

  const markAsRead = async (id?: string) => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        body: JSON.stringify({ id }),
      });
      const res = await fetch("/api/notifications");
      if (res.ok) setNotifications(await res.json());
    } catch (error) {
      console.error("Failed to update notifications", error);
    }
  };

  /**
   * Rewrite notification links that point to non-existent or cross-portal routes.
   * Handles:
   *  - Legacy `/portal/...` prefix (no such route group)
   *  - Cross-portal links (e.g. technician getting an `/admin/...` link)
   */
  const resolveNotificationLink = (link: string): string => {
    const portal = pathname.startsWith("/admin")
      ? "admin"
      : pathname.startsWith("/technician")
        ? "technician"
        : pathname.startsWith("/staff")
          ? "staff"
          : pathname.startsWith("/client")
            ? "client"
            : "admin";

    // Legacy `/portal/tasks/{id}` — no such route exists
    if (link.startsWith("/portal/tasks")) {
      return portal === "technician" ? "/technician/jobs" : "/admin/tasks";
    }

    // Generic `/portal/` prefix — strip and remap
    if (link.startsWith("/portal/")) {
      const sub = link.replace("/portal/", "");
      return `/${portal}/${sub}`;
    }

    // Cross-portal guard: don't navigate a technician to /admin/* or vice-versa
    if (portal === "technician" && link.startsWith("/admin/")) {
      // Map common admin routes to technician equivalents
      if (link.startsWith("/admin/tasks")) return "/technician/jobs";
      if (link.startsWith("/admin/technician-monitor")) return "/technician/hse";
      return "/technician/dashboard";
    }

    if (portal === "admin" && link.startsWith("/technician/")) {
      // Admin can view everything — let through
      return link;
    }

    return link;
  };

  const navigateTo = (href: string) => {
    router.push(href);
    setShowCommand(false);
    setShowNotifications(false);
  };

  const unreadCount = notifications.filter((notification) => !notification.read).length;

  return (
    <>
      <header className="rg-portal-header sticky top-0 z-30 flex w-full flex-col border-b border-border/70 bg-background/95 supports-backdrop-filter:bg-background/85 supports-backdrop-filter:backdrop-blur">
        {isImpersonating && (
          <div className="flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-2 bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm">
            <span className="flex items-center gap-2">
              <User className="size-4 opacity-80" />
              You are impersonating <strong className="font-bold">{userName}</strong>
            </span>
            <Button
              variant="secondary"
              size="sm"
              className="h-7 bg-white px-3 text-xs font-bold text-accent shadow-sm transition-colors hover:bg-white/90"
              onClick={async () => {
                await fetch("/api/admin/impersonate", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "stop" }),
                });
                window.location.href = "/admin/dashboard";
              }}
            >
              <LogOut className="mr-1.5 size-3" /> Return to Admin
            </Button>
          </div>
        )}
        <div className="flex min-h-16 w-full items-center justify-between px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-2 overflow-hidden sm:gap-3">
            {showBack && (
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                onClick={() => router.back()}
                className="-ml-2 shrink-0"
                aria-label="Go back"
              >
                <ArrowLeft className="size-5" />
              </Button>
            )}
            {/* Mobile: portal name for context (full menu lives in the bottom-nav "More").
                Desktop: breadcrumb trail. */}
            <span className="truncate font-(family-name:--portal-display) text-base font-bold text-foreground lg:hidden">
              {config.portalName}
            </span>
            <Breadcrumbs className="hidden lg:flex" />
          </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowCommand(true)}
            className="hidden h-9 min-w-[14rem] justify-start gap-2 bg-background px-3 text-muted-foreground md:inline-flex"
            aria-label="Open command palette"
          >
            <Search className="size-4" />
            <span className="text-sm">Search or jump to...</span>
            <span className="ml-auto rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              Ctrl K
            </span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            onClick={() => setShowCommand(true)}
            className="md:hidden"
            aria-label="Open command palette"
          >
            <Search className="size-5" />
          </Button>

          <ThemeToggle />

          <Popover open={showNotifications} onOpenChange={setShowNotifications}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                className="relative"
                aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
              >
                <Bell className="size-5" />
                {unreadCount > 0 && (
                  <span className="absolute right-2 top-2 size-2 rounded-full bg-primary ring-2 ring-background" />
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-xl p-0">
              <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-3">
                <div>
                  <h2 className="text-sm font-bold text-foreground">Notification center</h2>
                  <p className="text-xs text-muted-foreground">
                    {unreadCount > 0 ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}` : "All caught up"}
                  </p>
                </div>
                {notifications.length > 0 && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => markAsRead()}>
                    Mark all read
                  </Button>
                )}
              </div>

              {showPushPrompt && (
                <div className="flex items-start gap-3 border-b border-border bg-primary/5 px-4 py-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <Bell className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground">Enable push notifications</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Get alerts on this device even when the portal is closed.
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        className="h-7 gap-1.5 text-xs"
                        disabled={push.loading}
                        onClick={async () => {
                          const ok = await push.subscribe();
                          if (ok) toast.success("Subscribed to push notifications.");
                          else if (Notification.permission === "denied")
                            toast.error("Notifications are blocked in your browser settings.");
                        }}
                      >
                        {push.loading ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Bell className="size-3.5" />
                        )}
                        Turn on
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-muted-foreground"
                        onClick={() => {
                          setShowNotifications(false);
                          navigateTo(config.settingsPath);
                        }}
                      >
                        Settings
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <div className="max-h-[28rem] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center gap-3 p-8 text-center">
                    <Inbox className="size-8 text-muted-foreground/40" />
                    <div>
                      <p className="text-sm font-medium text-foreground">No notifications</p>
                      <p className="mt-1 text-xs text-muted-foreground">New work, requests, and system updates will land here.</p>
                    </div>
                  </div>
                ) : (
                  notifications.map((notification) => {
                    const Icon = getNotificationIcon(notification.type);

                    return (
                      <button
                        key={notification.id}
                        type="button"
                        onClick={() => {
                          if (notification.link) navigateTo(resolveNotificationLink(notification.link));
                          markAsRead(notification.id);
                        }}
                        className={cn(
                          "flex min-h-20 w-full gap-3 border-b border-border/60 px-4 py-3 text-left transition-colors duration-150 hover:bg-muted/50",
                          !notification.read && "bg-primary/5"
                        )}
                      >
                        <span className={cn("mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md", getNotificationColor(notification.type))}>
                          <Icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-3">
                            <span className="truncate text-sm font-bold text-foreground">{notification.title}</span>
                            <span className="shrink-0 text-[11px] text-muted-foreground">
                              {formatNotificationTime(notification.createdAt)}
                            </span>
                          </span>
                          {notification.message && (
                            <span className="mt-1 line-clamp-2 block text-xs leading-5 text-muted-foreground">
                              {notification.message}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>

      <Dialog open={showCommand} onOpenChange={setShowCommand}>
        <DialogContent className="top-[12vh] max-w-[min(44rem,calc(100vw-2rem))] translate-y-0 gap-0 overflow-hidden p-0" showCloseButton={false}>
          <DialogTitle className="sr-only">Command palette</DialogTitle>
          <DialogDescription className="sr-only">
            Search records and navigate through the portal.
          </DialogDescription>
          <div className="relative border-b border-border">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              autoFocus
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={isAdmin ? "Search work, companies, users, fleet..." : "Search navigation..."}
              className="h-14 rounded-none border-0 bg-background pl-11 pr-12 text-base shadow-none focus-visible:ring-0"
              aria-label="Command search"
            />
            {isSearching ? (
              <Loader2 className="absolute right-4 top-1/2 size-4 -translate-y-1/2 animate-spin text-primary" />
            ) : searchQuery ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                aria-label="Clear search"
              >
                <X className="size-4" />
              </Button>
            ) : null}
          </div>

          <div className="max-h-[28rem] overflow-y-auto p-2">
            {filteredNavItems.length > 0 && (
              <CommandGroup title={searchQuery ? "Navigation matches" : "Quick navigation"}>
                {filteredNavItems.map((item) => (
                  <NavCommandButton key={item.href} item={item} onSelect={() => navigateTo(item.href)} />
                ))}
              </CommandGroup>
            )}

            {isAdmin && searchQuery.trim().length >= 2 && (
              <CommandGroup title="Records">
                {searchResults.length === 0 && !isSearching ? (
                  <div className="flex items-center gap-3 rounded-md px-3 py-6 text-sm text-muted-foreground">
                    <Inbox className="size-4" />
                    No matching records found.
                  </div>
                ) : (
                  searchResults.map((result, index) => (
                    <SearchCommandButton
                      key={`${result.type}-${result.id}-${index}`}
                      result={result}
                      onSelect={() => navigateTo(result.url)}
                    />
                  ))
                )}
              </CommandGroup>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function CommandGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="py-1">
      <h3 className="px-3 py-2 text-[11px] font-medium uppercase text-muted-foreground">
        {title}
      </h3>
      <div className="space-y-1">{children}</div>
    </section>
  );
}

function NavCommandButton({
  item,
  onSelect,
}: {
  item: NavItem & { section: string };
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex min-h-12 w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors duration-150 hover:bg-muted"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
        <item.icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-foreground">{item.label}</span>
        <span className="block truncate text-xs text-muted-foreground">{item.section}</span>
      </span>
      <ChevronRight className="size-4 text-muted-foreground" />
    </button>
  );
}

function SearchCommandButton({
  result,
  onSelect,
}: {
  result: SearchResult;
  onSelect: () => void;
}) {
  const Icon = RESULT_ICONS[result.type] || FileText;

  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex min-h-12 w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors duration-150 hover:bg-muted"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-foreground">{result.title}</span>
        <span className="block truncate text-xs text-muted-foreground">{result.subtitle}</span>
      </span>
      <ChevronRight className="size-4 text-muted-foreground" />
    </button>
  );
}
