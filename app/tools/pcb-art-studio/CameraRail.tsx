"use client";

import { useEffect, useRef, useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { PcbIcon as Icon, type IconName } from "@/components/PcbIcon";

export type Command = {
  icon: IconName;
  label: string;
  run: () => void;
  pressed?: boolean;
  disabled?: boolean;
};

export function Tool({ icon, label, run, pressed, disabled }: Command) {
  return (
    <button
      className="pcbTool"
      type="button"
      data-tool={icon}
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={run}
      aria-pressed={pressed}
    >
      <Icon name={icon} />
    </button>
  );
}

type Tools = {
  history: Command[];
  zoom: Command[];
  play: Command;
  more: Command[];
  single?: Command;
};

// Keep pointer movement off the React rendering path. The whole editor
// wakes the tools, including touches inside the drawer and focus by keyboard.
function useIdleRail() {
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = rail.current!;
    const editor = el.closest(".pcbApp")!;
    let timer: number;
    function wake() {
      if (el.hasAttribute("data-idle")) el.removeAttribute("data-idle");
      window.clearTimeout(timer);
      timer = window.setTimeout(() => el.setAttribute("data-idle", ""), 3000);
    }
    const events = [
      "pointerdown",
      "pointermove",
      "pointerup",
      "focusin",
      "keydown",
    ];
    for (const event of events) editor.addEventListener(event, wake, true);
    wake();
    return () => {
      window.clearTimeout(timer);
      for (const event of events) editor.removeEventListener(event, wake, true);
    };
  }, []);
  return rail;
}

export default function CameraRail({
  history,
  zoom,
  play,
  more,
  single,
}: Tools) {
  const rail = useIdleRail();
  const [open, setOpen] = useState(false);
  function group(name: string, actions: Command[], popup = false) {
    if (!actions.length) return null;
    return (
      <div className={name}>
        {actions.map((action) =>
          popup ? (
            <button
              type="button"
              key={action.label}
              disabled={action.disabled}
              onClick={() => {
                setOpen(false);
                action.run();
              }}
            >
              <Icon name={action.icon} size={17} />
              {action.label}
            </button>
          ) : (
            <Tool key={action.label} {...action} />
          ),
        )}
      </div>
    );
  }
  if (single)
    return (
      <div ref={rail} className="pcbRail">
        <Tool {...single} />
      </div>
    );
  return (
    <div ref={rail} className="pcbRail" role="group" aria-label="Board tools">
      {group("pcbRailHistory", history)}
      <Tool {...play} />
      {group("pcbRailZoom", zoom)}
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          className="pcbTool pcbMore"
          title="More"
          aria-label="More"
        >
          <Icon name="more" />
        </Popover.Trigger>
        <Popover.Portal container={rail}>
          <Popover.Positioner
            side="left"
            align="end"
            sideOffset={6}
            collisionPadding={6}
          >
            <Popover.Popup
              className="pcbMoreMenu"
              aria-label="More board tools"
            >
              {group("pcbRailTools", more, true)}
              {group("pcbRailZoom", zoom, true)}
              {group("pcbRailHistory", history, true)}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
