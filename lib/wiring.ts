import originals from "@/data/pins.json";
import guides from "@/data/pinouts-guide.json";

export const boards = guides.map((g, i) => {
  const source = originals[i] ?? g;
  const [sda, scl, bclk, ws, din, dout, led, sck, miso, mosi, cs] = g.route;
  const bus = new Map([
    [sda, "I2C SDA"],
    [scl, "I2C SCL"],
    [sck, "SPI SCK"],
    [miso, "SPI MISO"],
    [mosi, "SPI MOSI"],
    [cs, "SPI CS"],
  ] as const);
  const pins = source.pins!.map(([position, label, type, detail]) => {
    const gpio = Number(detail.match(/\bGPIO(\d+)/)?.[1]);
    const strap = g.boot.some((n) => n === gpio);
    const safe = g.safe.includes(gpio);
    const conflict =
      /ADC2/.test(detail) && i !== 3
        ? "Avoid ADC2 with Wi-Fi. Prefer ADC1."
        : "";
    const info = [
      detail,
      bus.get(gpio),
      strap ? "Boot strap. Avoid external pulls at reset." : "",
      conflict,
    ]
      .filter(Boolean)
      .join(" · ");
    return {
      position,
      label,
      type,
      info,
      safe,
      strap,
      power: ["P", "G"].includes(type),
      serial: /SPI|I2C|UART|U\d[RT]XD/.test(info),
      adc: /ADC\d/.test(info),
    };
  });
  const recipes = [
    [
      "SSD1306 OLED",
      `SDA to GPIO${sda}, SCL to GPIO${scl}. Use 3.3 V pull-ups and scan for the address.`,
    ],
    [
      "INMP441 microphone",
      `BCLK to ${bclk}, WS to ${ws}, SD to ${din}. Power at 3.3 V and ground L/R for left audio.`,
    ],
    [
      "MAX98357A amplifier",
      dout === null
        ? "No free third output on CN1/P3. Use a different board or a documented breakout."
        : `BCLK to ${bclk}, LRC to ${ws}, DIN to ${dout}. Wire the speaker across both amp outputs, never to ground.`,
    ],
    [
      "WS2812B strip",
      `GPIO${led} through a 5 V AHCT buffer to DIN. Use a separate rated 5 V supply and common ground.`,
    ],
    [
      "SPI microSD",
      `SCK ${sck}, MISO ${miso}, MOSI ${mosi}, CS ${cs}. ${i === 5 ? "Use the onboard slot." : "Use 3.3 V logic and keep CS high when idle."}`,
    ],
  ];
  return { ...g, name: source.name, url: source.url, pins, recipes };
});
export function pinText(b: (typeof boards)[number]) {
  return [
    b.name,
    b.url,
    b.note,
    "Safe GPIO candidates: " + b.safe.join(", "),
    "Boot straps: " + (b.boot.join(", ") || "None on header"),
    "",
    "Position | Label | Type | Function",
    "--- | --- | --- | ---",
    ...b.pins.map((p) => [p.position, p.label, p.type, p.info].join(" | ")),
    "",
    "Independent examples using GPIO numbers and common ground. Configure routes explicitly.",
    ...b.recipes.map((r) => "- " + r.join(": ")),
  ].join("\n");
}
