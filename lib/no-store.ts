/* Personal pages (the proxy's routes) are never stored by a browser, proxy or CDN cache, whatever the page sends. */
export const NO_STORE = "private, no-store, max-age=0, must-revalidate";
export function noStore<T extends Response>(res: T): T {
  res.headers.set("Cache-Control", NO_STORE);
  return res;
}
