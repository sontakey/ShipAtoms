const affiliateRef = "aNk7pOaN9b";

export function lilygoUrl(store: URL): URL | null {
  if (
    (store.protocol !== "https:" && store.protocol !== "http:") ||
    (store.hostname !== "lilygo.cc" && store.hostname !== "www.lilygo.cc") ||
    store.port ||
    store.username ||
    store.password
  )
    return null;
  store.searchParams.set("bg_ref", affiliateRef);
  return store;
}

export function lilygoLink(href: string): string | null {
  if (!/lilygo.cc/i.test(href)) return null;
  try {
    const relative = href.startsWith("//");
    const url = lilygoUrl(new URL(relative ? "https:" + href : href));
    if (!url) return null;
    return relative ? url.href.replace(/^https:/, "") : url.href;
  } catch {
    return null;
  }
}
