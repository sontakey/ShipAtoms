import { Breadcrumb, DetailIntro, SectionNav } from "@/components/PageKit";
import { SectionHeading } from "@/components/LibraryKit";
import { Schema } from "@/components/Schema";
import { ActionLink } from "@/components/ShellKit";
import { PcbIcon } from "@/components/PcbIcon";
import { pageInfo } from "@/lib";
import {
  badgePath,
  marketPath,
  findOriginal,
  originalPath,
  remixPath,
} from "@/lib/pcb-art-studio/originals";
import Quote from "./Quote";
import styles from "./badges.module.css";

export const metadata = pageInfo(badgePath);

export default function EventBadges() {
  const luna = findOriginal("luna")!;
  return (
    <article className={"wrap " + styles.page}>
      <Schema path={badgePath} />
      <Breadcrumb parent={[marketPath, "PCB Art Marketplace"]}>
        Event badges
      </Breadcrumb>
      <DetailIntro
        context={<div className={styles.eyebrow}>Custom PCB art</div>}
        title="Badges for your event"
        summary="Turn your artwork into a circuit board badge for a hackathon, meetup or company event."
        media={
          <figure className={styles.example}>
            <img
              src="/pcb-art/cards/conference-badge.webp"
              width="1344"
              height="1050"
              alt="Luna, a purple PCB with a gold moth, clipped corners and a lanyard slot"
              fetchPriority="high"
              decoding="async"
            />
            <figcaption>
              <a href={originalPath(luna)}>
                Luna · 75 × 95 mm <PcbIcon name="arrow" size={16} />
              </a>
            </figcaption>
          </figure>
        }
      >
        <div className="lead-actions">
          <ActionLink primary href="#quote">
            Request a quote <PcbIcon name="down" size={16} />
          </ActionLink>
          <ActionLink href={remixPath(luna)}>Try the badge in 3D</ActionLink>
        </div>
      </DetailIntro>
      <section id="quote" className={styles.request}>
        <div>
          <SectionHeading>Tell us about your event</SectionHeading>
          <p>
            Send your date and a rough count. We’ll follow up by email about the
            artwork, timing and cost.
          </p>
          <p>No payment or commitment.</p>
          <a href="mailto:hello@shipatoms.com">hello@shipatoms.com</a>
        </div>
        <Quote />
      </section>
      <SectionNav label="More PCB art">
        <a href={marketPath}>PCB Art Marketplace</a>
        <a href="/tools/pcb-art-studio">PCB Art Studio</a>
        <a href="/guides/pcb-art">PCB art guide</a>
      </SectionNav>
    </article>
  );
}
