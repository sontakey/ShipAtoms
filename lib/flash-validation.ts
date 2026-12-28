import type { Entry, Part } from "./flash";
export type Image = { data: Uint8Array<ArrayBuffer>; address: number };
export type Device = { chip: string; mb: number; revision?: number };
export const chipIds: Record<string, number> = {
  ESP32: 0,
  "ESP32-S3": 9,
  "ESP32-C3": 5,
  "ESP32-C6": 13,
  "ESP32-P4": 18,
};
const boot: Record<string, number> = { ESP32: 0x1000, "ESP32-P4": 0x2000 };
export const hex = (n: number) => "0x" + n.toString(16);
export function parseOffset(raw: string) {
  if (!/^0x[\da-f]{1,7}$/i.test(raw))
    throw Error("Use a hexadecimal offset such as 0x10000.");
  const address = Number(raw);
  if (
    address > 0x3ff0000 ||
    (address % 65536 !== 0 && address !== 0x1000 && address !== 0x2000)
  )
    throw Error("Use a boot offset or an app partition aligned to 64 KB.");
  return address;
}
export async function verifyDigest(
  data: Uint8Array<ArrayBuffer>,
  part: Pick<Part, "sha256" | "size">,
) {
  if (data.length !== part.size) throw Error("Incomplete or changed download.");
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  if (
    Array.from(digest, (n) => n.toString(16).padStart(2, "0")).join("") !==
    part.sha256
  )
    throw Error("SHA-256 mismatch. No data written.");
}
function view(data: Uint8Array) {
  return new DataView(data.buffer, data.byteOffset, data.byteLength);
}
function appSpace(table: Uint8Array, address: number, type = 0) {
  const v = view(table);
  for (
    let i = 0;
    i + 32 <= Math.min(0xc00, table.length) && v.getUint16(i, true) === 0x50aa;
    i += 32
  ) {
    if (table[i + 2] === type && v.getUint32(i + 4, true) === address)
      return v.getUint32(i + 8, true);
  }
  throw Error(
    "No matching app in the partition table. Check the build and offset.",
  );
}
// Validate the extended header, ESP-IDF app descriptor and segment bounds.
// Verify the ESP XOR checksum even for local images without a release digest.
function imageLength(data: Uint8Array, device: Device, app: boolean) {
  const v = view(data);
  if (
    data.length < 48 ||
    data[0] !== 0xe9 ||
    !data[1] ||
    data[1] > 16 ||
    data[23] > 1
  )
    throw Error("Invalid ESP image header. Check the file and offset.");
  if (v.getUint16(12, true) !== chipIds[device.chip])
    throw Error("Image chip differs from " + device.chip + ".");
  if ((v.getUint32(32, true) === 0xabcd5432) !== app)
    throw Error(
      "Expected " +
        (app ? "an ESP-IDF app" : "a bootloader, not an OTA app") +
        ". Check the offset.",
    );
  const min = v.getUint16(15, true),
    max = v.getUint16(17, true);
  if (
    device.revision !== undefined &&
    (device.revision < min ||
      (max > 0 && max !== 65535 && device.revision > max))
  )
    throw Error("Unsupported chip revision for this image.");
  let pos = 24,
    checksum = 0xef;
  for (let i = 0; i < data[1]; i++) {
    if (pos + 8 > data.length) throw Error("Missing image segment.");
    const size = v.getUint32(pos + 4, true);
    pos += 8;
    if (pos + size > data.length) throw Error("Truncated image segment.");
    for (let end = pos + size; pos < end; pos++) checksum ^= data[pos];
  }
  const end = Math.ceil((pos + 1) / 16) * 16;
  if (
    data[end - 1] !== checksum ||
    end + (data[23] === 1 ? 32 : 0) > data.length
  )
    throw Error("Invalid image checksum or length.");
  return end + (data[23] === 1 ? 32 : 0);
}
// Local files have no trusted catalog digest. Check any SHA-256 trailers
// embedded by esptool in addition to the segment checksums and layout.
export async function verifyLocalFile(
  file: Image,
  device: Device,
  liveTable?: Uint8Array,
) {
  validateImages([file], device, undefined, liveTable);
  const { data, address } = file;
  const offsets =
    address >= 0x10000 ? [address] : [boot[device.chip] ?? 0, 0x10000];
  for (const offset of offsets) {
    const image = data.subarray(offset - address);
    if (image[23] !== 1) continue;
    const length = imageLength(image, device, offset >= 0x10000);
    const digest = new Uint8Array(
      await crypto.subtle.digest("SHA-256", image.subarray(0, length - 32)),
    );
    if (!digest.every((byte, i) => byte === image[length - 32 + i]))
      throw Error("The local ESP image has an invalid SHA-256 trailer.");
  }
}
export function validateImages(
  files: Image[],
  device: Device,
  expected?: { chip: string; entry: Entry },
  liveTable?: Uint8Array,
) {
  const { chip, mb } = device;
  if (!Object.hasOwn(chipIds, chip) || !Number.isInteger(mb) || mb <= 0)
    throw Error("Unsupported chip or unknown flash capacity.");
  if (expected && (expected.chip !== chip || expected.entry.flashMB !== mb))
    throw Error(
      "Board mismatch. Expected " +
        expected.chip +
        " with " +
        expected.entry.flashMB +
        " MB.",
    );
  const parts = expected?.entry.members ?? expected?.entry.parts;
  if (!files.length || files.length !== (parts?.length ?? 1))
    throw Error("Missing firmware parts.");
  let end = 0;
  files.forEach(({ data, address }, i) => {
    if (
      !data.length ||
      address < end ||
      address % 4096 ||
      address + data.length > mb * 1048576 ||
      (parts && (address !== parts[i].offset || data.length !== parts[i].size))
    )
      throw Error("Firmware does not fit this flash layout.");
    end = address + data.length;
  });
  const { data, address } = files[0],
    start = boot[chip] ?? 0;
  if (files.length === 1 && address >= 65536) {
    if (
      expected ||
      !liveTable ||
      address % 65536 ||
      appSpace(liveTable, address) < data.length
    )
      throw Error("App does not fit the installed partition.");
    if (imageLength(data, device, true) !== data.length)
      throw Error("Expected a single app image without extra data.");
    return;
  }
  if (address !== 0 && address !== start)
    throw Error("Invalid bootloader offset for " + chip + ".");
  if (address === 0 && start && data.subarray(0, start).some((b) => b !== 255))
    throw Error("Expected erased padding before the bootloader.");
  if (
    imageLength(data.subarray(start - address), device, false) >
    0x8000 - start
  )
    throw Error("Bootloader overlaps partitions.");
  if (files.length === 1 || expected?.entry.members) {
    const table = data.subarray(0x8000 - address);
    const appOffsets = [expected?.entry.appOffset ?? 0x10000];
    if (expected?.entry.extraAppOffset)
      appOffsets.push(expected.entry.extraAppOffset);
    for (const offset of appOffsets) {
      if (
        imageLength(data.subarray(offset - address), device, true) >
        appSpace(table, offset)
      )
        throw Error("Merged app exceeds partition.");
    }
    if (expected?.entry.members) {
      const [, ota, fs] = files;
      if (
        parts?.map((p) => p.role).join() !== "merged,ota-helper,filesystem" ||
        ota.data.length > appSpace(table, ota.address) ||
        imageLength(ota.data, device, true) !== ota.data.length ||
        fs.data.length !== appSpace(table, fs.address, 1)
      )
        throw Error("Invalid mesh firmware layout.");
    }
  } else {
    const roles = parts?.map((p) => p.role).join();
    if (roles === "bootloader,partitions,ota-data,app") {
      const ota = files[2],
        table = view(files[1].data);
      let matched = false;
      for (
        let i = 0;
        i + 32 <= table.byteLength && table.getUint16(i, true) === 0x50aa;
        i += 32
      ) {
        if (
          table.getUint16(i + 2, true) === 1 &&
          table.getUint32(i + 4, true) === ota.address &&
          table.getUint32(i + 8, true) === ota.data.length
        )
          matched = true;
      }
      if (!matched || !ota.data.every((b) => b === 255))
        throw Error("Invalid initial OTA data.");
    } else if (roles !== "bootloader,partitions,app")
      throw Error("Unexpected parts.");
    if (files[1].address !== 0x8000 || address !== start)
      throw Error("Unverified split layout.");
    const app = files.at(-1)!;
    if (
      app.data.length > appSpace(files[1].data, app.address) ||
      imageLength(app.data, device, true) !== app.data.length
    )
      throw Error("Invalid split app.");
  }
}

// Authenticate the archive before decompressing only its pinned members.
export async function unpack(
  entry: Entry,
  part: Part,
  data: Uint8Array<ArrayBuffer>,
): Promise<Image[]> {
  await verifyDigest(data, part);
  if (part.role !== "archive") return [{ data, address: part.offset }];
  if (!entry.members?.length) throw Error("Missing archive manifest.");
  const { unzipSync } = await import("fflate");
  const bins = unzipSync(data, {
    filter: (file) =>
      entry.members!.some(
        (m) => m.name === file.name && m.size === file.originalSize,
      ),
  });
  return Promise.all(
    entry.members.map(async (m) => {
      const data = new Uint8Array(bins[m.name]);
      await verifyDigest(data, m);
      return { data, address: m.offset };
    }),
  );
}
