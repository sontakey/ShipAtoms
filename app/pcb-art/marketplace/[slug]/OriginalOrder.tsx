"use client";
import { useState } from "react";
import { ActionButton, ActionLink } from "@/components/ShellKit";
import OrderPanel from "@/app/tools/pcb-art-studio/OrderPanel";
import {
  defaultFab,
  type Batch,
  type Fab,
} from "@/lib/pcb-art-studio/fabricators";
import { remixPath } from "@/lib/pcb-art-studio/originals";
import type { Print } from "@/lib/pcb-art-studio/prints";
import { usePlate } from "../usePlate";

export default function OriginalOrder({ work }: { work: Print }) {
  const [fab, setFab] = useState<Fab>(defaultFab);
  const [batch, setBatch] = useState<Batch>(5);
  const [message, notify] = useState("");
  const [wide, setWide] = useState(false);
  const { frame, error } = usePlate(work, "files", wide);
  const { item } = work;
  if (error)
    return <p role="alert">Could not prepare the board. Reload to retry.</p>;
  return (
    <div className="pcbPanel">
      {wide && (
        <div className="pcbColorNote">
          Using wider edge clearance for this export.
          <ActionButton onClick={() => setWide(false)}>
            Restore margins
          </ActionButton>
        </div>
      )}
      <OrderPanel
        b={frame?.b}
        stale={!frame}
        fab={fab}
        select={(name) => {
          setFab(name);
          setWide(false);
        }}
        batch={batch}
        setBatch={setBatch}
        notify={notify}
        original={item.archive ? item : undefined}
        change={
          item.archive || fab === "OSH Park"
            ? undefined
            : (patch) => setWide(!!patch.wideMargin)
        }
      />
      {fab === "OSH Park" && (
        <ActionLink href={remixPath(item)}>
          Adjust for OSH Park in the studio
        </ActionLink>
      )}
      {message && (
        <p className="pcbNote" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
