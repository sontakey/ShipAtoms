"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ActionLink } from "@/components/ShellKit";
import { PcbIcon } from "@/components/PcbIcon";
import { remixPath } from "@/lib/pcb-art-studio/originals";
import type { Print } from "@/lib/pcb-art-studio/prints";

const OriginalOrder = dynamic(() => import("./OriginalOrder"), {
  ssr: false,
  loading: () => <p role="status">Preparing order settings...</p>,
});

// Skip worker setup and the KiCad download until the panel approaches
// the screen. An anchor jump also works before the client has hydrated.
export default function Order({ work }: { work: Print }) {
  const root = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true);
        observer.disconnect();
      }
    });
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <section
      className="pcbOrder pcbApp"
      ref={root}
      id="make"
      aria-label="Order from a fab"
    >
      {near ? (
        <OriginalOrder work={work} />
      ) : (
        <>
          <h2>Order from a fab</h2>
          <ActionLink href={remixPath(work.item)}>
            Open in studio <PcbIcon name="arrow" />
          </ActionLink>
        </>
      )}
    </section>
  );
}
