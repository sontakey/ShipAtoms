"use client";
import { useMemo, useRef, useState } from "react";
import PcbBoard3D, { type PcbBoard3DHandle } from "@/components/PcbBoard3D";
import { ActionButton } from "@/components/ShellKit";
import { PcbIcon } from "@/components/PcbIcon";
import { usePlate } from "./usePlate";
import { boardToSpec } from "@/lib/pcb-art-studio/surface";
import type { Print } from "@/lib/pcb-art-studio/prints";
import PrintImage from "./PrintImage";

export default function LiveBoard({
  work,
  card = false,
  onStop,
}: {
  work: Print;
  card?: boolean;
  onStop?: () => void;
}) {
  const { frame, error } = usePlate(work, card ? "card" : "board");
  const [failed, setFailed] = useState(false);
  const ref = useRef<PcbBoard3DHandle>(null);
  const spec = useMemo(
    () => (frame ? { ...boardToSpec(frame.b), prepared: frame.maps } : null),
    [frame],
  );
  return (
    <div className="artLive">
      {error || failed ? (
        <>
          <PrintImage work={work} hero={!card} />
          {!card && (
            <span role="status">3D is unavailable. Showing the render.</span>
          )}
        </>
      ) : (
        <PcbBoard3D
          mode={card ? "card" : "interactive"}
          spec={spec}
          active
          intro
          ref={ref}
          onFailure={setFailed}
          onMotion={(mode) => {
            if (card && mode === "still") onStop?.();
          }}
          posterAlt={work.alt}
          fallback={<PrintImage work={work} hero={!card} />}
        />
      )}
      {!card && !failed && !error && (
        <div className="artViewTools">
          <ActionButton
            aria-label="Show front"
            onClick={() => ref.current?.resetView("front")}
          >
            Front
          </ActionButton>
          <ActionButton
            aria-label="Show back"
            onClick={() => ref.current?.resetView("back")}
          >
            Back
          </ActionButton>
          <ActionButton
            aria-label="Reset 3D view"
            onClick={() => ref.current?.resetView()}
          >
            <PcbIcon name="reset" />
          </ActionButton>
          <ActionButton
            aria-label="Replay light sweep"
            onClick={() => ref.current?.cinematic("intro")}
          >
            <PcbIcon name="tilt" />
          </ActionButton>
        </div>
      )}
    </div>
  );
}
