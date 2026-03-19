"use client";

import { useState, useRef, useEffect } from "react";
import { Menu, Bell, Search, Calendar, X, CheckCircle, Clock, AlertCircle, TrendingUp, Inbox } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { toast } from "sonner";
import { format } from "date-fns";
import { useRouter, usePathname } from "next/navigation";

interface PortalHeaderProps {
  onMenuClick: () => void;
  userName: string;
  accentColor: string;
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

export function PortalHeader({ onMenuClick }: PortalHeaderProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  
  const notificationRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Detect Portal
  const isAdmin = pathname.startsWith("/admin");
  const isClient = pathname.startsWith("/client");
  const isTech = pathname.startsWith("/technician");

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
    // Poll for notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const markAsRead = async (id?: string) => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        body: JSON.stringify({ id }),
      });
      // Refresh notifications locally
      const res = await fetch("/api/notifications");
      if (res.ok) setNotifications(await res.json());
    } catch (e) {
      console.error("Failed to mark as read", e);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    const query = encodeURIComponent(searchQuery);
    
    if (isAdmin) {
      toast.info(`Searching records for: "${searchQuery}"`);
      router.push(`/admin/discovery?search=${query}`);
    } else if (isClient) {
      toast.info(`Searching requests for: "${searchQuery}"`);
      router.push(`/client/requests?search=${query}`);
    } else if (isTech) {
      toast.info(`Searching jobs for: "${searchQuery}"`);
      router.push(`/technician/jobs?search=${query}`);
    } else {
      toast.info(`Searching for: "${searchQuery}"`);
    }
    
    setShowSearch(false);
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
      case "TASK": return "text-amber-500 bg-amber-500/10";
      case "CONFIRMATION": return "text-primary bg-primary/10";
      case "REQUEST": return "text-destructive bg-destructive/10";
      default: return "text-blue-500 bg-blue-500/10";
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-16 bg-background/80 backdrop-blur-md border-b border-border flex items-center justify-between px-4 lg:px-8">
      {/* Left: Mobile menu + Breadcrumbs */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Breadcrumbs />
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        
        {/* Date Display */}
        <div className="hidden min-[1100px]:flex items-center gap-2.5 px-3 py-1.5 bg-muted/30 border border-border/50 rounded-xl mr-2">
          <Calendar className="w-3.5 h-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground whitespace-nowrap">
            {format(new Date(), 'EEEE, MMMM do')}
          </span>
        </div>

        {/* Search Toggle */}
        <div className="relative" ref={searchRef}>
          <button 
            onClick={() => setShowSearch(!showSearch)}
            className={`p-2 rounded-xl transition-all ${showSearch ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-accent'}`}
          >
            <Search className="w-5 h-5 opacity-70" />
          </button>

          {showSearch && (
            <div className="absolute right-0 mt-2 w-72 md:w-96 bg-popover border border-border rounded-2xl shadow-2xl p-2 animate-in fade-in zoom-in-95 duration-200">
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  autoFocus
                  type="text"
                  placeholder={isAdmin ? "Search records..." : isClient ? "Search requests..." : "Search jobs..."}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-muted/50 border border-border rounded-xl pl-10 pr-10 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all font-bold"
                />
                {searchQuery && (
                  <button 
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </form>
            </div>
          )}
        </div>
        
        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2 rounded-xl transition-all relative ${showNotifications ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-accent'}`}
          >
            <Bell className="w-5 h-5 opacity-70" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-background shadow-[0_0_8px_rgba(var(--primary),0.5)] animate-pulse" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-popover border border-border rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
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
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
