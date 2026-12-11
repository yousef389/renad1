const rawBase = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const BASE_PATH = rawBase.endsWith("/") ? rawBase.slice(0, -1) : rawBase;

/**
 * Prefix a public/ asset path with the deployment base path (e.g. /renad1 on GitHub Pages).
 * Leaves external URLs, blob URLs, data URIs, and already-prefixed paths untouched.
 */
export function asset(path: string): string {
  if (!path) return path;
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("blob:") ||
    path.startsWith("data:")
  ) {
    return path;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (BASE_PATH && (normalized === BASE_PATH || normalized.startsWith(`${BASE_PATH}/`))) {
    return normalized;
  }
  return `${BASE_PATH}${normalized}`;
}
