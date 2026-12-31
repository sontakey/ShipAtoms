import type { Product } from "./bench";
import stores from "@/data/stores.json";
import { lilygoUrl } from "./lilygo";

export type PurchaseBoard = Pick<Product, "slug" | "brand" | "name" | "officialUrl">;

type Program = {
  manufacturerOnly?: boolean;
  // After approval replace null with a function returning the approved direct
  // store URL for eligible SKUs and null for others. Keep the store origin.
  affiliate: null | ((product: PurchaseBoard, store: URL) => URL | null);
};
const programs: Record<string, Program> = {
  Waveshare: { manufacturerOnly: true, affiliate: null },
  "Seeed Studio": {
    affiliate(_, store) {
      if (
        store.origin !== "https://www.seeedstudio.com" ||
        !(
          /^\/[^/]+-p-\d+\.html$/.test(store.pathname) ||
          store.pathname === "/respeaker-clip-wearable-ai-recorder.html"
        )
      )
        return null;
      store.searchParams.set("sensecap_affiliate", "laBHQ5v");
      store.searchParams.set("referring_service", "link");
      return store;
    },
  },
  M5Stack: { affiliate: null },
  Pimoroni: { affiliate: null },
  SparkFun: {
    affiliate(_, store) {
      // Only the verified SparkFun Original SKUs qualify.
      if (
        store.origin !== "https://www.sparkfun.com" ||
        ![
          "/products/17745",
          "/products/24870",
          "/sparkfun-thing-plus-rp2040.html",
          "/sparkfun-pro-micro-rp2350.html",
        ].includes(store.pathname)
      )
        return null;
      store.searchParams.set("affiliate_code", "elQKL74XBb");
      return store;
    },
  },
  LILYGO: { affiliate: (_, store) => lilygoUrl(store) },
};
const tag = "shvetasonta0d-20";
const exact: Record<string, string> = {
  "raspberry-pi-pico-2": "B0DCKH85WR",
  "adafruit-feather-rp2040": "B0929FSTVR",
  "adafruit-esp32-s3-feather": "B0DXTZHCJJ",
  "adafruit-esp32-s3-reverse-tft-feather": "B0DY2JQZ5L",
  "adafruit-qt-py-rp2040": "B09Q1P8QHP",
  "adafruit-feather-rp2040-with-usb-type-a-host": "B0DXHJJLKK",
  "adafruit-feather-esp32-s2": "B09MBLN5V7",
  "adafruit-circuit-playground-express": "B0764NQ1WW",
  "arduino-uno-r4-wifi": "B0C8V88Z9D",
  "arduino-uno-r4-minima": "B0C78K4CD4",
  "seeed-studio-xiao-esp32s3-sense": "B0C69FFVHH",
  "seeed-studio-xiao-esp32c3": "B0B94JZ2YF",
  "seeed-studio-wio-terminal": "B08CKJKP9Y",
  "seeed-studio-xiao-rp2040": "B0H3G14BNT",
  "seeed-studio-xiao-rp2350": "B0DRNMN7S1",
  "seeed-studio-xiao-nrf52840-sense": "B09T94SZ8K",
  "m5stack-cardputer-adv": "B0GP6D9P7H",
  "m5stack-cores3": "B0C7G5GPGC",
  "m5stack-m5stickc-plus2": "B0D6LCQ19Z",
  "arduino-uno-r3": "B00CBZ4CII",
  "pjrc-teensy-4-1": "B0CV221MF3",
  "pjrc-teensy-4-0": "B08RSCFBNF",
  "flipper-zero": "B0DH567GJX",
  "nvidia-jetson-orin-nano-super-developer-kit": "B0BZJTQ5YP",
};
const storeUrls: Record<string, string> = stores;

export function purchase(p: PurchaseBoard, context: "default" | "flash" = "default") {
  const program = programs[p.brand];
  const official = storeUrls[p.slug] ?? p.officialUrl;
  const storeUrl = new URL(official);
  const direct = program?.affiliate?.(p, storeUrl) ?? lilygoUrl(storeUrl);
  const model = p.name.startsWith(p.brand + " ")
    ? p.name
    : p.brand + " " + p.name;
  const asin = exact[p.slug];
  const amazon = program?.manufacturerOnly && context !== "flash"
    ? null
    : asin
      ? "https://www.amazon.com/dp/" + asin + "?tag=" + tag
      : "https://www.amazon.com/s?" + new URLSearchParams({ k: model, tag });
  return {
    model,
    store: direct?.href ?? official,
    sponsored: !!direct,
    amazon,
    asin,
    variant: p.slug === "pjrc-teensy-4-1" ? "without Ethernet chip" : null,
  };
}
