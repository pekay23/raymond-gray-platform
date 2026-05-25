/**
 * Root wrapper. Auth is now Supabase (cookie-based, read server-side via
 * `auth()`), so no client session provider is needed here. Theme is handled
 * in the portal layer. We just render the main-content landmark.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <div id="main-content" className="relative">
      {children}
    </div>
  );
}
