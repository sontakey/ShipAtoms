import { lilygoUrl } from "./lilygo";
export const sponsoredRel = "sponsored nofollow noopener";
export function merchant(href: string) {
  if (!/^https?:\/\//i.test(href)) return null;
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  if (url.username || url.password || url.port) return null;
  const host = url.hostname.replace(/^www\./, "");
  const tagged = (network: string) => ({
    network,
    href: url.href,
    rel: sponsoredRel,
  });
  if (lilygoUrl(url)) return tagged("bixgrow");
  switch (host) {
    case "elecrow.com": {
      const target = url.href;
      url = new URL(
        "https://www.awin1.com/cread.php?awinmid=82721&awinaffid=3208103",
      );
      url.searchParams.set("ued", target);
      return tagged("awin");
    }
    case "omi.me":
      if (url.pathname === "/") url.hostname = "www.omi.me";
      url.searchParams.set("ref", "sameersontakey");
      return tagged("omi");
    case "pcbway.com":
      // Order handoffs start at the referral landing page. Leave technical
      // references, project pages and API links at their actual destination.
      if (
        !["/", "/g/ueb5kp", "/orderonline.aspx"].includes(
          url.pathname.toLowerCase(),
        )
      )
        return null;
      url = new URL("https://pcbway.com/g/UEB5kp");
      return tagged("pcbway");
    case "dfrobot.com":
      url.searchParams.set("tracking", "OqlcFz");
      return tagged("dfrobot");
    case "amazon.com":
      url.searchParams.set("tag", "shvetasonta0d-20");
      return tagged("amazon");
    case "seeedstudio.com":
      if (
        url.pathname !== "/" &&
        url.pathname !== "/fusion_pcb.html" &&
        !/^\/[^/]+-p-\d+\.html$/.test(url.pathname) &&
        url.pathname !== "/respeaker-clip-wearable-ai-recorder.html"
      )
        return null;
      url.searchParams.set("sensecap_affiliate", "laBHQ5v");
      url.searchParams.set("referring_service", "link");
      return tagged("seeed");
    case "sparkfun.com":
      if (
        ![
          "/products/17745",
          "/products/11190",
          "/pcb-antenna-u-fl-2-4ghz.html",
          "/products/24870",
          "/sparkfun-thing-plus-rp2040.html",
          "/sparkfun-pro-micro-rp2350.html",
        ].includes(url.pathname)
      )
        return null;
      url.searchParams.set("affiliate_code", "elQKL74XBb");
      return tagged("sparkfun");
    default:
      return null;
  }
}
