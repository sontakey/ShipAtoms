"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ActionLink } from "@/components/ShellKit";
import { PcbIcon } from "@/components/PcbIcon";
import { remixPath } from "@/lib/pcb-art-studio/originals";
import type { Print } from "@/lib/pcb-art-studio/prints";
import { checkoutEnabled } from "@/lib/checkout/flags";
import ReleaseOrder from "./ReleaseOrder";

const OriginalOrder = dynamic(() => import("./OriginalOrder"), {
  ssr: false,
  loading: () => <p role="status">Preparing order settings...</p>,
});

// Skip worker setup and the KiCad download until the panel approaches
// the screen. An anchor jump also works before the client has hydrated.
export default function Order({ work }: { work: Print }) {
  if (work.item.render)
    return (
      <section className="pcbOrder pcbApp" id="make" aria-label="Order from a fab">
        <ReleaseOrder work={work} />
        {!checkoutEnabled && <Soon />}
      </section>
    );
  return <StudioOrder work={work} />;
}
function Soon() {
  return <p className="soonNote">Direct checkout opening soon.</p>;
}
function StudioOrder({ work }: { work: Print }) {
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
      {!checkoutEnabled && <Soon />}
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
