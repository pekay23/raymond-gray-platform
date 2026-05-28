/**
 * Subtle indeterminate top bar shown while a server-paginated list refetches
 * (page change / search / filter). Render inside a `relative` container.
 */
export function ListLoadingBar({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden" aria-hidden="true">
      <div className="rg-indeterminate-bar h-full w-1/4 rounded-full bg-primary" />
    </div>
  );
}
