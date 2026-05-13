"use client";

import { useState, useEffect } from "react";
import { Menu, Bell, Search, Calendar, X, CheckCircle, Clock, AlertCircle, TrendingUp, Inbox, Loader2, Car, User, FileText, ChevronRight } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { toast } from "sonner";
import { format } from "date-fns";
import { useRouter, usePathname } from "next/navigation";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import type { PortalConfig } from "./portal-config";

interface PortalHeaderProps {
  onMenuClick: () => void;
  config: PortalConfig;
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
  type: 'INQUIRY' | 'VEHICLE' | 'USER';
  title: string;
  subtitle: string;
  url: string;
}

export function PortalHeader({ onMenuClick, config }: PortalHeaderProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  const router = useRouter();
  const pathname = usePathname();

  const isAdmin = pathname.startsWith("/admin");

  // 0. Real-time Local Clock Tick
  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // 1. Universal Live Search Logic
  useEffect(() => {
    if (!isAdmin || !searchQuery || searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/admin/universal-search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results || []);
        }
      } catch (e) {
        console.error("Live search fault", e);
      } finally {
        setIsSearching(false);
      }
    }, 350);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, isAdmin]);

  // 2. Notifications Handlers
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch("/api/notifications");
        if (res.ok) {
          const data = await res.json();
          setNotifications(data);
        }
      } catch (e) {
        console.error("Failed to fetch notifications", e);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const markAsRead = async (id?: string) => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        body: JSON.stringify({ id }),
      });
      const res = await fetch("/api/notifications");
      if (res.ok) setNotifications(await res.json());
    } catch (e) {
      console.error("Failed to mark as read", e);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "TASK": return Clock;
      case "CONFIRMATION": return CheckCircle;
      case "REQUEST": return AlertCircle;
      default: return TrendingUp;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "TASK": return "text-warning bg-warning/10";
      case "CONFIRMATION": return "text-primary bg-primary/10";
      case "REQUEST": return "text-destructive bg-destructive/10";
      default: return "text-info bg-info/10";
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const renderResultIcon = (type: string) => {
    switch (type) {
      case 'VEHICLE': return <Car className="w-3.5 h-3.5" />;
      case 'USER': return <User className="w-3.5 h-3.5" />;
      default: return <FileText className="w-3.5 h-3.5" />;
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-background/80 backdrop-blur-md border-b border-border flex items-center justify-between px-4 lg:px-8 portal-header">
      <div className="flex items-center gap-4 min-w-0 overflow-hidden">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="portal-mobile-mark lg:hidden">
          <span>{config.portalName}</span>
        </div>
        <Breadcrumbs />
      </div>

      <div className="flex items-center gap-3 shrink-0">

        <div className="hidden min-[1100px]:flex items-center gap-2.5 px-3 py-1.5 bg-muted/30 border border-border/50 rounded-xl mr-2">
          <Calendar className="w-3.5 h-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground whitespace-nowrap flex items-center gap-2">
            {format(new Date(), 'EEEE, MMMM do')}
            {currentTime && (
              <>
                <span className="w-1 h-1 rounded-full bg-border" />
                <span className="text-foreground font-mono font-bold lowercase">{format(currentTime, 'hh:mm:ss a')}</span>
              </>
            )}
          </span>
        </div>

        {/* UPGRADED: Live Search Command Popover */}
        <Popover open={showSearch} onOpenChange={setShowSearch}>
          <PopoverTrigger asChild>
            <button
              className={`p-2 rounded-xl transition-all ${showSearch ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-accent'}`}
              aria-label="Global Search"
            >
              <Search className="w-5 h-5 opacity-70" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[22rem] md:w-[26rem] rounded-2xl p-0 overflow-hidden shadow-2xl border-border/50">
            <div className="p-2 border-b border-border/50 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-50" />
              <Input
                autoFocus
                type="text"
                placeholder="Type to search anything..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-11 pr-10 py-5 rounded-xl border-transparent bg-muted/50 focus-visible:bg-background font-bold text-sm shadow-none"
                aria-label="Search"
              />
              {isSearching ? (
                <Loader2 className="absolute right-5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 animate-spin text-primary" />
              ) : searchQuery ? (
                <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted">
                  <X className="w-3.5 h-3.5 opacity-50" />
                </button>
              ) : null}
            </div>

            <div className="max-h-[320px] overflow-y-auto p-2 no-scrollbar space-y-1">
              {!isAdmin ? (
                 <div className="p-8 text-center text-xs font-medium text-muted-foreground">Press Enter to lookup basic requests.</div>
              ) : searchQuery.length < 2 ? (
                 <div className="p-6 text-center text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-40 flex flex-col items-center gap-2">
                    <Search className="w-6 h-6 opacity-30" />
                    Search System Universe
                 </div>
              ) : searchResults.length === 0 && !isSearching ? (
                 <div className="p-8 text-center">
                    <p className="text-xs font-bold text-muted-foreground italic">Zero tactical matches.</p>
                 </div>
              ) : (
                searchResults.map((result, idx) => (
                  <button
                    key={`${result.type}-${result.id}-${idx}`}
                    onClick={() => {
                      router.push(result.url);
                      setShowSearch(false);
                      setSearchQuery("");
                    }}
                    className="w-full flex items-center gap-4 p-3 hover:bg-muted/60 rounded-xl transition-colors group text-left border border-transparent hover:border-border/50"
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border shadow-sm ${
                      result.type === 'VEHICLE' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600' : 
                      result.type === 'USER' ? 'bg-purple-500/10 border-purple-500/20 text-purple-600' : 
                      'bg-blue-500/10 border-blue-500/20 text-blue-600'
                    }`}>
                      {renderResultIcon(result.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                       <p className="font-bold text-sm text-foreground tracking-tight truncate leading-snug group-hover:text-primary transition-colors">
                          {result.title}
                       </p>
                       <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60 truncate">
                          {result.subtitle}
                       </p>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                  </button>
                ))
              )}
            </div>
            
            {searchQuery.length >= 2 && isAdmin && (
              <div className="p-2 bg-muted/20 border-t border-border/50 text-center">
                 <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-[0.2em]">System Universal Search</p>
              </div>
            )}
          </PopoverContent>
        </Popover>

        {/* Notifications Popover */}
        <Popover open={showNotifications} onOpenChange={setShowNotifications}>
          <PopoverTrigger asChild>
            <button
              className={`p-2 rounded-xl transition-all relative ${showNotifications ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-accent'}`}
              aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
            >
              <Bell className="w-5 h-5 opacity-70" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-background animate-pulse" />
              )}
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 rounded-2xl p-0 overflow-hidden shadow-2xl border-border/50">
            <div className="p-4 border-b border-border bg-muted/20 flex justify-between items-center">
              <h3 className="text-xs font-black uppercase tracking-widest text-foreground">Notifications</h3>
              <span className={`text-[10px] font-bold ${unreadCount > 0 ? 'text-primary bg-primary/10' : 'text-muted-foreground bg-muted'} px-2 py-0.5 rounded-full`}>
                {unreadCount} New
              </span>
            </div>
            <div className="max-h-96 overflow-y-auto no-scrollbar">
              {notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <Inbox className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">No notifications</p>
                </div>
              ) : (
                notifications.map((n) => {
                  const Icon = getNotificationIcon(n.type);
                  return (
                    <button
                      key={n.id}
                      onClick={() => {
                        if (n.link) router.push(n.link);
                        markAsRead(n.id);
                        setShowNotifications(false);
                      }}
                      className={`w-full p-4 border-b border-border/50 hover:bg-muted/30 transition-all flex items-start gap-4 text-left group ${!n.read ? 'bg-primary/5' : ''}`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center border border-current shrink-0 ${getNotificationColor(n.type)}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-[9px] font-black uppercase tracking-tighter opacity-40">{n.type}</span>
                          <span className="text-[9px] font-bold text-muted-foreground">
                            {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className={`text-xs font-bold truncate group-hover:text-primary transition-colors ${!n.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                          {n.title}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
            {notifications.length > 0 && (
              <button
                onClick={() => markAsRead()}
                className="w-full py-3 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary border-t border-border transition-colors bg-muted/5 group flex items-center justify-center gap-2"
              >
                Clear all
              </button>
            )}
          </PopoverContent>
        </Popover>
      </div>
    </header>
  );
}
