import { recordEvent } from "@/components/Events";

// Begin only after the user confirms a validated image. Disconnect and a
// rejected write can both report the same terminal failure.
export function startFlash(
  board: string,
  firmware: string,
  send = recordEvent,
) {
  let finished = false;
  function emit(name: string) {
    try {
      send(name, { board, firmware });
    } catch {
      /* Telemetry is optional. */
    }
  }
  emit("flash_start");
  return (verified: boolean) => {
    if (finished) return;
    finished = true;
    emit(verified ? "flash_success" : "flash_fail");
  };
}
