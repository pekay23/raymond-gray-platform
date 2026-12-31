import { STAGE_MARKETING_ASSETS } from "./stage-marketing-assets";

const assetPaths = new Set<string>(STAGE_MARKETING_ASSETS);
export function safePath(pathname: string) {
  let decoded: string;
  try { decoded = decodeURIComponent(pathname); } catch { return null; }
  if (/[\\\\\u0000-\u001f]/.test(decoded) || /%2f|%5c/i.test(pathname) ||
      decoded.split("/").some(part => part === ".." || part === ".") || decoded.includes("//")) return null;
  return decoded;
}
export function safeImageRequest(url: URL) {
  if (url.searchParams.size !== 3 ||
      ["url", "w", "q"].some(k => url.searchParams.getAll(k).length !== 1)) return false;
  const src = url.searchParams.get("url") ?? "";
  const w = Number(url.searchParams.get("w"));
  const q = Number(url.searchParams.get("q"));
  const decoded = safePath(src);
  return !!decoded && decoded.startsWith("/") && !decoded.includes("?") &&
    assetPaths.has(decoded) && Number.isInteger(w) && w >= 16 && w <= 3840 &&
    Number.isInteger(q) && q >= 1 && q <= 100;
}
