// Landmark PCB art starters. Each plate is the finished board rasterized on
// the studio's 0.20 mm grid, with the same tone bands the engraving plates use:
// 0 solder mask, 86 copper under mask, 178 exposed gold, 246 white silkscreen.
import { unzlibSync } from "fflate";
import type { Design } from "./design";

export const landmarkSamples = [
  "Texas Capitol",
  "Mount Fuji",
  "Lake Travis",
];
export const landmarkPosters = [
  "texas-capitol",
  "mount-fuji",
  "lake-travis",
];

const plates: { width: number; height: number; data: string }[] = [
  {
    width: 495,
    height: 700,
    data:
      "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" +
      "EAgEAoFAIBAIBAKBQCBK+R/jSUhd",
  },
  {
    width: 495,
    height: 495,
    data:
      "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",
  },
  {
    width: 495,
    height: 495,
    data:
      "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" +
      "F7Ddno3LKnNGpOIr706+Nvefuf2z3UllHqdOguIl74YfV3/fpIcZZWx3YsSdZFWKie2evyaZl+4Ebi4Qo3yaRemZp7JqnK4uugXs" +
      "X1O0xpQmzgZedtXIFzI17lZXLZpGCXF7OwCxyRdF9RqNKE2cCzzjqvkjkMZdYbsfPnar7f7DTVHo50i/Jpq6lyZ6Iem8uNurvnfe" +
      "vPTf2tRHds37dy9E//z9j3UAfNvtz3h4rpqvWW/b7Vnkb2lieDWL+99NM3VZktJEfoGtXdxNE8uZ4t3RmHsixqOuzaoRM8HClLoo" +
      "PXNWmUvK8AqxWp9AbOZ+Azxu1lULgrOweOkxAVqTRI1w+0nUQFcLcVNlWrVmhZE0iToeeJCd8P5J33vTeOZ+WGfsqrG4SeKq+ZYq" +
      "CDk1RX2pwWvJmY+y4c+7vUv3Qz3sh83+YrzQVaPbJv5B4BLvFCYb7n+hh5n+/P105Ff4ttu/w3DcfiN9Rx5eLW7ZIIbBvmaKZJCE" +
      "36jzrloCd8ozv72syFWj7/S5Y7ZpMsqqhRdFuEWums47U893D99Q5JGBemTVQtv9YZR5+AoEM1FBas6bVwlxE4M73K1Lm0R9GtYA" +
      "98ca90PEG3LmxRJ/A9jVrppzFZ4589PhfyRxs/Pd1p55xW5D/K/XTZF8X1KtD6iFrZsATbtqUaowXnDQkERlcT+iuBLufMldTqOS" +
      "6OSFOmWu2W1AuUbi78YTqywD233rd8e5ar+Wyz0v/WrK4J1JLMq4TRdFXlnoqj1yUvcX/G3UKXA5PGX+eEe4gXEpH5mdvck48U0T" +
      "oJm6anUeIH3ASyGJytja+iRqHDn79FSuWijdFGsamTLPz43rFGkLbkre453jbN5gLDLIlCw8DlMhJrh92+2YWrXuWTUqvgkK3tW1" +
      "arfiYSvCvJBT6Eukc+ZPdUeOmTwON8HJ4P6wtWqcMg80ZggyqFeMX5avWaFg7eAn9My/0X80A07eKEdT7mGWvz1nXqYd8fbK9751" +
      "W2mcWdge7kgwP87bOCHCnZkA5QIxD/c9nxLh9nn84g5fxax0x6WJjAvC02agZl8F69JESv4Xl17OHb3WOt8tTKKOXEWSctWCW42L" +
      "LPJZEcoMek9l7uKsoP/Wu2e28JMw5JKJPEFp4kM8HvO2/Cj4nvmtIp62+/GQMtz3MvQ07me5VEm6HZt7ZVVqKUHTGnen/5R5QWt2" +
      "HoomsePSRG4CtNUzzyVRqcpVe0q3xFXLZyGq5k5rpJuLAr9yHFqf4CV81NIqShNjV+2ZDA8uYaQ7jFZjp4hPsMeu2l+KKV+a6OLE" +
      "89N23+UNnKvmkqPsWGmWLFKowu1IFQM+79qx4y/BHSZRfVctp8yZVbi1uF1i0ZCnqz++dAczFXfe/k7UxCLqg02M8icp+T2UeW5K" +
      "3XwzTztXTaLM6+a7udJEks53U6JcPl+5ULkrX6XtVqTqjWsnidij/5YrTYxwp7JqKdyFZYRUNdB1OXN+c6F77v/xd7MlgZ9wRYDj" +
      "yxviCVAXh7MUlyUUShPZnPljatUvb4iUeajxi6WJxFvS1KfZgd5KugN32WoC9OlIl0sT2+a71UnUGdK9Je44Z05RkrliFUkSd7QV" +
      "z7a4tco8/I5r2ysuo8zjvW744qVIPz8twpPJJzPL6KtnFyZRH1vx+GmWr9MfhiafhO32dxxic9f8p/mBPsFVk3nmsX4em0R1XKEM" +
      "XLXsFEk2ZGamSLy423emnjNiTNz9EdcQeK4akyigYAKOnnnlZV21FZR5Gbcr4Ob4DcadVOaJrBqUeYMyV8XdJsr8LZ456boS1D7E" +
      "e1PyGSV2h4xkJZ2qOU0fztV3Wxq59AZPZIKb0PZvjdKNtmkDbuBee8djtIO30UODMkeDMkeDMkeDMgdu4Abubr/ZaftmNOBGq8A9" +
      "gw1y3LNw0wx7nq9hT74VLruxbLloO/fKZf4ouJNUv+Ff3AK43fB38TW4iXva6bjXkm7aDzdthBuO1atctRn3dpp0S1d9nZVmGfJk" +
      "aJtl1YSuWjmGK32S6ZcXZJlFrq1hA+6cMm+K2Lsq88pyyJfiRoN02zlIIuGSKPOartfOqqHtJsX7Hegsrp0u2UmVXa92A4p+gcsm" +
      "US1njpK7qO6LmxRANPj0tGckUQU3tQZuQtQ9QFJKa472C8TqnC9BYFXsqXdW7Z22Gw2eOdqxuOuUeeZSoyRqZTS9TzULGqQb7WDc" +
      "4+Mmo2i3nIptjLvFvyaNu5fA7SzqlwbO/qC14W72LbRfa0iiPrKprhB4t05ZSvvOJ5vOku6KF8UCNw3ATSIVvVHh8e/9QBvCM2+X" +
      "dWHcLVet4iSqpl+bWPmFpYnSx6vKbbs8blcqV5DQsec9yH9F3A1lbohbkd5U6vL6iF2VRa3rX9HDgbY7U+YFiTsOd3xkrpuw5Ozl" +
      "THvjFrk3OSlX6kuD1I3AVVN63FSTZmk8iivDb5h0O0j3QNmeittxwS/AGOcnS2WJvXBrfTFBRkTjcOdvwaJWTdiJKlVgl0Sdrswj" +
      "upBQN2eAh+IevQAOzQR3Zera/6CUUuH+KCsQU6nntDkRTKWqx0V6qZ05DwdxwrIChyRtH71pL909S97RGMGYqsxtjC6V+lZqPNtF" +
      "fk6/4YJqBlWQZrGTrfg3FLip66SsMkBSeBJ6x0MDsrbvEm6DIaZG3MrHh15vC6doqjLP5Wtqfxy8l8RtocbrdacuAJQm9vSmt+TD" +
      "VMziJ+wstQlX8jeGZ9Ug3TJ/1lqXTscN211EQ3Nwj816tvjDqZyYyoMtxZ62Wzpx9en1uPM1ASLcw3PcjbhdF9z6NHK669KU3h8E" +
      "ahm4xZQ5WiYTVYd7ZduNlpVR+1RqGfe8ucrWvRp0k2SyQJizt+mcpRPVbmhyefrYfaZ0T9n3dVddTibdQJlvFIhJtXlaUeyDW7P1" +
      "rMvVqhkvx5Il1Vo3glPhhnRvrcp9CNQkL8D9GtwIxDbEbcg7h3u631xVQpgx8jWz9ST5Tb7vXCCWyb3FxSx2Icz8wmOEYbxw+xBo" +
      "hHSzNwHcowOxGbinMMnENdL8VG2yLr9MVVb2mDOIsqr6XFquJ+45xeE1m4M/vl3sVfQK3B93xR3zNqetOgN06l69r9HgXcdVPN+N" +
      "BdlD/bQOntPqtlupcxORVlZynCsoTElX6R9wjYGfudJEmmUD+R6TZhkTcwNwWbM6SDfacbiFezWJ6vSl5r85TE/eRvHe3o4bpntS" +
      "Vg0NyhwNuEcb84b9pbUGutBJxU33Geh0v6/D7c7HnVlsNA43Mu0DX393hnSj7SLdaNVuVcWywJM986Y9dwqm2OAgmmyaBZ45GnCj" +
      "DcMN+C/CTbSQtOfLyVzJZCZSERX7P8j/qjnkbAXcK8l33t/qidv1we0WxI2ixBcpc1jvV7lqEF0EYutkVHTmpLqYJfUJ27XcyqOa" +
      "BQ240YAbDbjRDnTVJMfGknguSrDWVOTC6QtlgBvNRCyA+z20HZ8aA+59xbfilN/tcCump1Q1oElTWrOaaAmP7HW4K04PkONeerqI" +
      "YLvRgBu4gRu40YB7sVhE9aXsB+0r0A7AjTKHN0k3ipjehhvFiS+TbjB9jatG69HO65Wa3QrlvteOak53XDvEA4EYGnCjATcacKMB" +
      "d3dfnvRf2egJgfs9ApwLoYD7CF0lKFMD7mOtM3C/iTdsN9rxuE08alEn28wJQroh3cAN3GjAjQbcaMA9zzNPLtOXfAu40YAbDbjR" +
      "gBsNuNGA28g1T/neOr8euIEbuNGAGw240YAbDbjRRuEmtBMacAM3lDlsN9qrcYtSTCS+Cl2N7EqNm77/L9ut9CJ0NbSrCtzZVSn3" +
      "VaKL0NXYroAbuGG7YbuVbrvsInQ1tivgBm7gBm4MLHBjYIEbA3sQbukhEGaPID10wo3ty5CRqK85uKWzJ2ajIf09Q9x292U4WlNw" +
      "i+fKrEZD/HuWuM1uzHC4ZuBWHLljMxqKI34scVvdmeF4Dcb9bzc+69EnKzzO0KMQ3hqZ4nZG71cZohi3Ne3iZda0NectmPDW1ImY" +
      "8DbEbU67dJ05bafb6NjAwKt+0MKhM8LdQbZLF9rT1p2mYsBbVwVmwJv8f6MG3ERkTbuQzrGnrTw8p523suiPDC+oxf0tXhWuhTyG" +
      "9q68732uI2AS6fZ98lfR3pd3DmXxHu9X5GW09+cdkZTc4mtp7847BVKIexDtHq525UoJgzfc2D2X8eYvTR3/SFW4zWI1WoW2SXBt" +
      "G307WUUqd6UwOf7nrNEg2vZJsupVUCa5M9PkmlTLxsCkE523Xz+Gtn0G3PXEbcrbZKqHBSYtWvl+rfAFkSBIcu/yriRXtdEW/0iJ" +
      "t1VXkru6w265/aRHnqX0VglTMOI9rmRd2Vxl8SMmT2716EyORayByO5x1uxqt/ut6UrucgL3/o+ucEGGqqEZXe12v/quVPUHI52M" +
      "KV3tdr/arjpMZqIt24h6XIq2PW3wfhdt8H4XbfB+F23wfhdt8H4XbfB+F21shbv51rfgDdpoaGhoaGhoaGhoaGhoaGhoaGhoyvYf" +
      "tpIIgw==",
  },
];

const cache = new Map<number, Uint8Array>();

function decode(index: number) {
  const hit = cache.get(index);
  if (hit) return hit;
  const plate = plates[index];
  const raw = Uint8Array.from(atob(plate.data), (c) => c.charCodeAt(0));
  const pixels = unzlibSync(raw);
  cache.set(index, pixels);
  return pixels;
}

export function landmarkPlate(d: Design, W: number, H: number) {
  const index = d.sample - 9;
  const plate = plates[index];
  if (!plate) return;
  const pixels = decode(index);
  const fit = d.fit === "Contain" ? Math.min : Math.max;
  const scale =
    (fit(W / plate.width, H / plate.height) * d.scale) / 100;
  const out = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) {
    const y = (j + 0.5 - H / 2) / scale + plate.height / 2;
    if (y < 0 || y >= plate.height) continue;
    for (let i = 0; i < W; i++) {
      const x = (i + 0.5 - W / 2) / scale + plate.width / 2;
      if (x >= 0 && x < plate.width)
        out[j * W + i] = pixels[Math.floor(y) * plate.width + Math.floor(x)];
    }
  }
  return out;
}
