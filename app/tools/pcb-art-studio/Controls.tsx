"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { PcbIcon } from "@/components/PcbIcon";

const points = [56, 0.54, 0.71];
const positions = ["peek", "half", "full"] as const;
export type Snap = (typeof positions)[number];
type Sheet = typeof import("@base-ui/react/drawer").Drawer;

// Read Base UI's live swipe offsets without forcing layout or passing
// every pointer move through React. CSS handles the snap on release.
function followDrawer(popup: HTMLDivElement | null) {
  const stage = popup
    ?.closest(".pcbGrid")
    ?.querySelector<HTMLElement>(".pcbStage");
  if (!popup || !stage) return;
  // WebKit exposes the drawer's focus guards as buttons so VoiceOver can
  // move between the canvas and the sheet. Name them without changing
  // their roles, focus handlers or tab order.
  const guards = requestAnimationFrame(() => {
    const frame = popup.closest(".pcbDrawerArea");
    frame
      ?.querySelectorAll<HTMLElement>(
        '[data-base-ui-focus-guard][role="button"]:not([aria-label])',
      )
      .forEach((guard) => {
        guard.setAttribute(
          "aria-label",
          guard.dataset.type === "inside"
            ? "Leave board controls"
            : "Enter board controls",
        );
      });
  });
  const sync = () => {
    if (popup.hasAttribute("data-swiping")) {
      const offset = popup.style.getPropertyValue("--drawer-snap-point-offset");
      const shift = popup.style.getPropertyValue("--drawer-swipe-movement-y");
      stage.style.setProperty("--pcb-travel", `calc(${offset} + ${shift})`);
    } else stage.style.removeProperty("--pcb-travel");
  };
  const observer = new MutationObserver(sync);
  observer.observe(popup, { attributeFilter: ["data-swiping", "style"] });
  return () => {
    cancelAnimationFrame(guards);
    observer.disconnect();
    stage.style.removeProperty("--pcb-travel");
  };
}

// Base UI and the preview measure the same space above the safe inset.
// The step bar sits over the dock. Only Order stays visible at the peek.
export default function Controls({
  snap,
  setSnap,
  title,
  design,
  status,
  children,
}: {
  snap: Snap;
  setSnap: (snap: Snap) => void;
  title: string;
  design: string;
  status: string;
  children: ReactNode;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [Drawer, load] = useState<Sheet>();
  const [portrait, setPortrait] = useState(false);
  const index = positions.indexOf(snap);

  useEffect(() => {
    const container = frame.current!;
    const observer = new ResizeObserver(() => {
      const sheet =
        getComputedStyle(container).getPropertyValue("--pcb-drawer").trim() ===
        "1";
      setPortrait(sheet);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    // The static half sheet is also usable if the gesture chunk is offline.
    if (portrait && !Drawer)
      void import("@base-ui/react/drawer")
        .then(({ Drawer }) => load(Drawer))
        .catch(() => {});
  }, [portrait, Drawer]);

  const bar = (
    <div className="pcbGripRow">
      <button
        type="button"
        className="pcbTool"
        data-base-ui-swipe-ignore=""
        aria-label="Collapse controls"
        aria-controls="pcb-controls"
        disabled={snap === "peek"}
        onClick={() => setSnap(positions[index - 1])}
      >
        <PcbIcon name="down" />
      </button>
      <strong>{portrait && snap === "peek" ? design : title}</strong>
      <div className="pcbGrip" />
      <span className="pcbSaved" title={status}>
        {status === "Saved on device" ? (
          <>
            <PcbIcon name="check" size={15} />
            Saved
          </>
        ) : (
          status
        )}
      </span>
      <button
        type="button"
        className="pcbTool"
        aria-label="Expand controls"
        data-base-ui-swipe-ignore=""
        aria-controls="pcb-controls"
        disabled={snap === "full"}
        onClick={() => setSnap(positions[index + 1])}
      >
        <PcbIcon name="up" />
      </button>
    </div>
  );
  const panel = (
    <div
      className="pcbScroll"
      id="pcb-controls"
      role="region"
      aria-label={title}
      tabIndex={-1}
      data-base-ui-swipe-ignore=""
      inert={portrait && snap === "peek"}
    >
      {children}
    </div>
  );

  return (
    <div className="pcbDrawerArea" ref={frame}>
      {portrait && Drawer ? (
        <Drawer.Root
          open
          modal={false}
          disablePointerDismissal
          snapToSequentialPoints
          snapPoints={points}
          snapPoint={points[index]}
          onOpenChange={(_, event) => event.cancel()}
          onSnapPointChange={(point, event) => {
            if (point === null) {
              event.cancel();
              setSnap("peek");
              return;
            }
            const next = positions[points.indexOf(Number(point))];
            if (next) setSnap(next);
          }}
        >
          <Drawer.VirtualKeyboardProvider>
            <Drawer.Portal container={frame}>
              <Drawer.Viewport className="pcbDockViewport">
                <Drawer.Popup
                  ref={followDrawer}
                  className="pcbDock"
                  initialFocus={false}
                  finalFocus={false}
                >
                  <Drawer.Title className="pcbHidden">
                    Board controls, {snap} height
                  </Drawer.Title>
                  {bar}
                  {panel}
                </Drawer.Popup>
              </Drawer.Viewport>
            </Drawer.Portal>
          </Drawer.VirtualKeyboardProvider>
        </Drawer.Root>
      ) : (
        <div className="pcbDock">
          {bar}
          {panel}
        </div>
      )}
    </div>
  );
}
