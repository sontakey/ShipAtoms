const aliases: Record<string, string> = {
  M5StickS3: "M5Stack StickS3",
  AtomS3: "M5Stack AtomS3",
  AtomS3R: "M5Stack AtomS3R",
  Cardputer: "M5Stack Cardputer",
  "Cardputer ADV": "M5Stack Cardputer ADV",
  "XIAO ESP32-S3": "XIAO ESP32S3",
  "XIAO ESP32-S3 Sense": "XIAO ESP32S3 Sense",
};
export const deviceName = (device: string) => aliases[device] ?? device;

// Only expand boards with a known MCU. A product family can span several chips.
const s3 = new Set([
  "M5Stack CoreS3",
  "M5Stack CoreS3 LITE",
  "M5Stack CoreS3 SE",
  "M5Stack StickS3",
  "M5Stack AtomS3",
  "M5Stack AtomS3R",
  "M5Stack AtomS3R-CAM",
  "AtomS3R AI Chatbot Kit",
  "M5Stack Cardputer",
  "M5Stack Cardputer ADV",
  "M5Stack StopWatch",
  "Voice S3R",
  "Spotpear Bolita V2",
  "Home Assistant Voice Preview Edition",
  "EchoEar",
  "ESP-VoCat",
  "EchoKit",
  "Onju Voice",
  "Freenove FNK0104B",
  "Freenove ES3C28P",
  "Freenove ES3C40P",
  "Sonatino",
  "Satellite1",
  "reTerminal Sticky",
  "Guition JC3636K718C",
]);
export function deviceFilters(devices: string[]) {
  const values = new Set(devices.map(deviceName));
  if ([...values].some((d) => s3.has(d) || /ESP32-?S3\b/i.test(d)))
    values.add("ESP32-S3");
  return [...values];
}
export function licenseFamily(license: string) {
  if (/^No license|^Unclear/i.test(license)) return "Unspecified or unclear";
  if (
    /^(Custom|PolyForm|Modified|Espressif MIT|MakoTalk)|noncommercial|restricted|CC BY-NC|proprietary/i.test(
      license,
    )
  )
    return "Restricted or custom";
  if (/^MIT or Apache/.test(license)) return "Dual license";
  for (const family of [
    "MIT",
    "Apache",
    "AGPL",
    "LGPL",
    "GPL",
    "BSD",
    "CERN-OHL",
    "MulanPSL",
    "BSL",
  ])
    if (license.startsWith(family)) return family;
  return "Other";
}
