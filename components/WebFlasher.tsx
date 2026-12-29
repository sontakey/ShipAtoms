"use client";
import { useEffect, useRef, useState } from "react";
import type { ESPLoader, Transport } from "esptool-js";
import { ActionButton, ChoiceStrip } from "./ShellKit";
import { FilterSelect } from "./Filters";
import {
  chipIds,
  hex,
  parseOffset,
  validateImages,
  verifyLocalFile,
  unpack,
  type Image,
} from "@/lib/flash-validation";
import { startFlash } from "@/lib/flash-attempt";
import type { Entry } from "@/lib/flash";

type Session = {
  cancel: AbortController;
  transport?: Transport;
  loader?: ESPLoader;
  images: Image[];
  writing: boolean;
  verified?: boolean;
  finish?: ReturnType<typeof startFlash>;
};
async function release(session: Session) {
  session.cancel.abort();
  const transport = session.transport;
  session.transport = undefined;
  await transport?.disconnect().catch(() => {
    /* USB may already be gone. */
  });
}
const speeds = ["460800", "921600", "115200"];
export default function WebFlasher({
  target,
  firmware,
  onWriting,
}: {
  firmware?: string;
  target?: { chip: string; entry: Entry };
  onWriting: (writing: boolean) => void;
}) {
  const [supported, setSupported] = useState<boolean>();
  const [local, setLocal] = useState(!target),
    [file, setFile] = useState<File>(),
    [offset, setOffset] = useState("0x0"),
    [baud, setBaud] = useState(speeds[0]);
  const [phase, setPhase] = useState<
    "idle" | "checking" | "ready" | "writing" | "done"
  >("idle");
  const [status, setStatus] = useState(""),
    [log, setLog] = useState(""),
    [progress, setProgress] = useState(0),
    [confirmed, setConfirmed] = useState(false);
  const [erase, setErase] = useState(false);
  const requiresErase = !local && !!target?.entry.eraseRequired;
  const active = useRef<Session | null>(null);
  const output = useRef<HTMLPreElement>(null);
  const busy = phase === "checking" || phase === "ready" || phase === "writing";
  useEffect(() => {
    setSupported(
      window.isSecureContext &&
        !!navigator.serial?.requestPort &&
        !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent),
    );
    function warn(e: BeforeUnloadEvent) {
      if (active.current?.writing) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      const s = active.current;
      if (s && !s.writing) void release(s);
    };
  }, []);
  useEffect(() => {
    if (output.current) output.current.scrollTop = output.current.scrollHeight;
  }, [log]);
  function disconnect(s: Session, message: string, done = false) {
    if (active.current !== s) return;
    active.current = null;
    s.finish?.(done);
    setPhase(done ? "done" : "idle");
    setConfirmed(false);
    setErase(false);
    setStatus(message);
    onWriting(false);
    void release(s);
  }
  async function connect() {
    if (active.current) return;
    const s: Session = {
      cancel: new AbortController(),
      images: [],
      writing: false,
    };
    active.current = s;
    const signal = s.cancel.signal;
    const append = (line: string) => {
      if (!signal.aborted) setLog((prev) => (prev + line).slice(-5000));
    };
    setStatus("Choose the board’s USB serial port.");
    setPhase("checking");
    setLog("");
    setProgress(0);
    try {
      const address = local ? parseOffset(offset) : 0;
      if (
        local &&
        (!file ||
          !file.size ||
          file.size > 64 * 1048576 ||
          !file.name.toLowerCase().endsWith(".bin"))
      )
        throw Error("Choose a nonempty .bin up to 64 MB.");
      const port = await navigator.serial.requestPort();
      signal.throwIfAborted();
      port.addEventListener(
        "disconnect",
        () => {
          if (!s.verified)
            disconnect(
              s,
              s.writing
                ? "USB disconnected during write. Reconnect in BOOT mode and repeat the complete install."
                : "Board disconnected.",
            );
        },
        { signal },
      );
      setStatus("Detecting chip and flash capacity…");
      const { Transport, ESPLoader } = await import("esptool-js");
      signal.throwIfAborted();
      const transport = (s.transport = new Transport(port));
      // Read security information in the ROM before uploading the stub or changing baud.
      class BoardLoader extends ESPLoader {
        override async runStub() {
          signal.throwIfAborted();
          const chip = this.chip.CHIP_NAME;
          if (target && chip !== target.chip)
            throw Error(
              "Detected " + chip + ". This board needs " + target.chip + ".",
            );
          if (!Object.hasOwn(chipIds, chip))
            throw Error("Unsupported chip: " + chip);
          // Classic ESP32 has no GET_SECURITY_INFO command. Use Espressif's
          // read-only FLASH_CRYPT_CNT and ABS_DONE fields (esptool/targets/esp32.py).
          if (chip === "ESP32") {
            if (
              (await this.readReg(0x3ff5a000)) & (0x7f << 20) ||
              (await this.readReg(0x3ff5a018)) & 0x30
            )
              throw Error(
                "Protected device. Use the manufacturer’s firmware workflow.",
              );
          } else {
            const info = await this.getSecurityInfo();
            if (
              info.parsedFlags.SECURE_BOOT_EN ||
              info.parsedFlags.SECURE_DOWNLOAD_ENABLE ||
              info.flashCryptCnt
            )
              throw Error(
                "Protected device. Use the manufacturer’s firmware workflow.",
              );
          }
          signal.throwIfAborted();
          return super.runStub();
        }
      }
      const loader = (s.loader = new BoardLoader({
        transport,
        baudrate: Number(baud),
        terminal: {
          clean: () => setLog(""),
          write: append,
          writeLine: (line) => append(line + "\n"),
        },
      }));
      const description = await loader.main().finally(async () => {
        // A cancelled connection can finish opening after the original cleanup.
        if (signal.aborted) await transport.disconnect().catch(() => {});
      });
      signal.throwIfAborted();
      const chip = loader.chip.CHIP_NAME;

      const size = await loader.detectFlashSize();
      const mb = Number(size?.match(/^(\d+)MB$/)?.[1]);
      if (!mb) throw Error("Could not confirm flash capacity.");
      const rom = loader.chip;
      // ESP image revisions use major * 100 + minor. The classic loader
      // returns only major, and C6 inherits C3 methods with a different layout.
      let revision: number;
      if (chip === "ESP32") {
        const major = await rom.getChipRevision!(loader);
        revision =
          100 * major + (((await loader.readReg(0x3ff5a014)) >>> 24) & 3);
      } else if (chip === "ESP32-C6") {
        // EFUSE_BLOCK1_ADDR + word 3, per esptool/targets/esp32c6.py.
        const word = await loader.readReg(0x600b0850);
        revision = 100 * ((word >>> 22) & 3) + ((word >>> 18) & 15);
      } else if (
        "getMajorChipVersion" in rom &&
        typeof rom.getMajorChipVersion === "function" &&
        "getMinorChipVersion" in rom &&
        typeof rom.getMinorChipVersion === "function"
      ) {
        revision =
          100 * (await rom.getMajorChipVersion(loader)) +
          (await rom.getMinorChipVersion(loader));
      } else throw Error("Could not confirm chip revision.");
      if (!local && target && target.entry.flashMB !== mb)
        throw Error(
          "Detected " +
            size +
            ". This release requires " +
            target.entry.flashMB +
            " MB.",
        );
      signal.throwIfAborted();
      setStatus(description + " · " + size + " · Checking images…");
      if (local && file) {
        s.images.push({
          address,
          data: new Uint8Array(await file.arrayBuffer()),
        });
      } else if (target) {
        for (const part of target.entry.parts ?? []) {
          const res = await fetch(
            "/api/flash-binary?id=" + encodeURIComponent(part.id),
            { signal },
          );
          if (!res.ok) throw Error("Release unavailable. No data written.");
          const data = new Uint8Array(await res.arrayBuffer());
          s.images.push(...(await unpack(target.entry, part, data)));
          append(part.role + " · SHA-256 verified\n");
        }
      }
      signal.throwIfAborted();
      const table =
        address >= 65536 ? await loader.readFlash(0x8000, 0xc00) : undefined;
      const device = { chip, mb, revision };
      if (local) await verifyLocalFile(s.images[0], device, table);
      else validateImages(s.images, device, target);
      signal.throwIfAborted();
      setStatus(description + " · " + size + " · Ready to write");
      setPhase("ready");
    } catch (err) {
      if (signal.aborted) {
        await release(s);
        return;
      }
      disconnect(
        s,
        err instanceof DOMException && err.name === "NotFoundError"
          ? "Port selection cancelled."
          : err instanceof Error
            ? err.message
            : "Connection failed. Try BOOT and RESET.",
      );
    }
  }
  async function write() {
    const s = active.current;
    if (
      !confirmed ||
      (requiresErase && !erase) ||
      phase !== "ready" ||
      !s?.loader ||
      s.writing ||
      s.cancel.signal.aborted
    )
      return;
    s.writing = true;
    s.finish = startFlash(
      target?.entry.board ?? s.loader.chip.CHIP_NAME,
      local ? "local-bin" : (firmware ?? target?.entry.project ?? "unknown"),
    );
    onWriting(true);
    setPhase("writing");
    setStatus("Writing and verifying. Keep USB connected and this tab open.");
    const total = s.images.reduce((sum, f) => sum + f.data.length, 0);
    try {
      if (requiresErase && !s.loader.IS_STUB)
        throw Error("Clean install unavailable in ROM mode.");
      await s.loader.writeFlash({
        fileArray: s.images,
        eraseAll: requiresErase && erase,
        flashMode: "keep",
        flashFreq: "keep",
        flashSize: "keep",
        compress: true,
        reportProgress: (i, written, size) => {
          const before = s.images
            .slice(0, i)
            .reduce((n, f) => n + f.data.length, 0);
          if (!s.cancel.signal.aborted)
            setProgress(
              Math.min(
                99,
                Math.floor(
                  ((before + (written / size) * s.images[i].data.length) *
                    100) /
                    total,
                ),
              ),
            );
        },
      });
      s.cancel.signal.throwIfAborted();
      s.verified = true;
      s.finish(true);
      setProgress(100);
      // Native USB can disappear during reset. Verification has finished.
      await s.loader.after("hard_reset").catch(() => {});
      disconnect(
        s,
        "Write complete. Press RESET if the board hasn’t restarted.",
        true,
      );
    } catch (err) {
      disconnect(
        s,
        "Write interrupted. Reconnect in BOOT mode and repeat the complete install. " +
          (err instanceof Error ? err.message : ""),
      );
    }
  }
  return (
    <div className="serial-tool">
      {target && (
        <fieldset disabled={busy}>
          <ChoiceStrip
            label="Image source"
            items={[target.entry.project.startsWith("app-pixels-") ? "ShipAtoms build" : "Verified release", "Flash your own .bin"]}
            value={Number(local)}
            onChange={(n) => {
              setLocal(!!n);
              setFile(undefined);
              setStatus("");
              setLog("");
              setProgress(0);
              setPhase("idle");
            }}
          />
        </fieldset>
      )}
      {supported === false && (
        <p role="status">
          Use Chrome or Edge over USB-C to flash from your browser. Open this
          page on a desktop computer.
        </p>
      )}
      <fieldset disabled={busy}>
        {local ? (
          <>
            <p>
              Files stay on this computer. Use a trusted ESP-IDF image for an
              unprotected board. A local file’s origin cannot be verified.
            </p>
            <label>
              Local .bin
              <input
                type="file"
                accept=".bin"
                onChange={(e) => {
                  setFile(e.target.files?.[0]);
                  setStatus("");
                  setPhase("idle");
                }}
              />
            </label>
            <label>
              Flash offset
              <input
                spellCheck={false}
                value={offset}
                onChange={(e) => setOffset(e.target.value)}
                list="flash-offsets"
              />
            </label>
            <datalist id="flash-offsets">
              <option value="0x0">Merged</option>
              <option value="0x10000">App</option>
            </datalist>
            <p>
              Use 0x0 for a full merged image or 0x10000 for an app if the build
              specifies it. Custom app offsets must match the installed
              partition table. Writing an app alone does not switch OTA slots.
            </p>
          </>
        ) : (
          <>
            {requiresErase && (
              <p>
                This clean install requires a separate confirmation to erase the
                entire flash.
              </p>
            )}
            {target?.entry.members?.map((m) => (
              <details key={m.name}>
                <summary>
                  {m.role} · {hex(m.offset)} · {m.size.toLocaleString("en-US")}{" "}
                  bytes
                </summary>
                <code>SHA-256 {m.sha256}</code>
              </details>
            ))}
            {target?.entry.parts?.map((p) => (
              <details key={p.id}>
                <summary>
                  {p.role}{" "}
                  {p.role === "archive" ? "download" : "· " + hex(p.offset)} ·{" "}
                  {p.size.toLocaleString("en-US")} bytes
                </summary>
                <code>SHA-256 {p.sha256}</code>
              </details>
            ))}
          </>
        )}
        <label>
          Baud rate
          <FilterSelect
            label="Baud rate"
            options={speeds}
            value={baud}
            onSelect={setBaud}
          />
        </label>
      </fieldset>
      {status && <p role="status">{status}</p>}
      {(phase === "writing" || phase === "done") && (
        <div>
          <progress value={progress} max={100} aria-label="Write progress" />{" "}
          {progress}%
        </div>
      )}
      {log && (
        <pre ref={output} aria-label="Serial log">
          {log}
        </pre>
      )}
      {phase === "ready" && requiresErase && (
        <label className="confirm">
          <input
            type="checkbox"
            checked={erase}
            onChange={(e) => setErase(e.target.checked)}
          />
          Erase the entire flash for this clean install, including all saved
          data.
        </label>
      )}
      {phase === "ready" && (
        <label className="confirm">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
          />
          I checked the exact board, revision and offsets and backed up my data.
          Writing can erase firmware and settings.
        </label>
      )}
      <div className="flash-actions">
        {!busy && (
          <ActionButton
            primary
            disabled={!supported || (local && !file)}
            onClick={connect}
          >
            Connect board
          </ActionButton>
        )}
        {phase === "ready" && (
          <ActionButton
            primary
            disabled={!confirmed || (requiresErase && !erase)}
            onClick={write}
          >
            Write firmware
          </ActionButton>
        )}
        {busy && phase !== "writing" && (
          <ActionButton
            onClick={() =>
              active.current &&
              disconnect(active.current, "Disconnected. No data written.")
            }
          >
            {phase === "ready" ? "Disconnect" : "Cancel"}
          </ActionButton>
        )}
      </div>
    </div>
  );
}
