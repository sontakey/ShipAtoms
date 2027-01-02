import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import { PillarBacklink } from "@/components/PillarBacklink";
import { Schema } from "@/components/Schema";
import { pageInfo } from "@/lib";
import PcbArtTool from "./PcbArtTool";
import styles from "./pcb-art.module.css";

export const metadata = pageInfo("/tools/pcb-art");

export default function Page() {
  return (
    <article className={`wrap ${styles.page}`}>
      <Schema path="/tools/pcb-art" />
      <Breadcrumb>Tools / PCB art generator</Breadcrumb>
      <PageHero
        art="layers"
        summary="Convert any image or SVG into a 5-tone circuit board design, or lay out a custom PCB business card with a scannable gold QR code. Preview copper, soldermask, ENIG gold and backlit FR-4 locally in your browser, then download a fab-ready RS-274X Gerber ZIP."
      >
        Image to PCB Art &amp; Business Card Generator
      </PageHero>
      <SectionNav label="PCB art resources">
        <a href="/tools/pcb-art-studio">PCB Art Studio</a>
        <a href="/pcb-art/marketplace">PCB Art Marketplace</a>
        <a href="/guides/pcb-art">PCB art guide</a>
        <a href="/guides/pcb-art/business-cards">Business cards</a>
        <a href="/guides/pcb-art/backlit-lamps">Backlit lamps</a>
        <a href="/guides/pcb-art/kicad">KiCad workflow</a>
        <a href="/guides/pcb-art/badges">Conference badges</a>
      </SectionNav>
      <PillarBacklink path="/tools/pcb-art" />
      <PcbArtTool />
    </article>
  );
}
