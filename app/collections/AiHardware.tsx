import { MerchantLink } from "@/components/MerchantLink";
import { FeaturedSlot } from "@/components/FeaturedSlot";
import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import {
  ResourceCard,
  ResourceGrid,
  SectionHeading,
} from "@/components/LibraryKit";
import { CollectionNav } from "@/components/CollectionNav";
import { Schema } from "@/components/Schema";
import { products, software } from "@/lib/bench";
import { projects } from "@/lib/catalog";
import { hardwareGroups } from "@/lib/hardwareGroups";
import styles from "./hardware.module.css";

const groups = hardwareGroups.map((group) => ({
  ...group,
  devices: group.devices.map(([href, description, label]) => {
    const slug = href.split("/")[2];
    const product = products.find((p) => p.slug === slug);
    const project = projects.find(
      (p) => p.slug === (product?.relatedProjects[0] || slug),
    );
    const github =
      project?.url ||
      software.find((s) => s.slug === product?.compatibleSoftware[0])!.url;
    const brand = product?.brand || project!.repo.split("/")[0];
    return {
      href,
      description,
      title: label || product!.name,
      meta: brand,
      official: product?.officialUrl || github,
      github,
      credit: product?.image.author || brand,
    };
  }),
}));

export default function AiHardware({
  name,
  summary,
}: {
  name: string;
  summary: string;
}) {
  return (
    <div className="wrap unified illustrated">
      <Schema
        path="/collections/ai-hardware"
        objects={[{ "@type": "CollectionPage", name }]}
      />
      <Breadcrumb parent={["/collections", "Collections"]}>{name}</Breadcrumb>
      <PageHero detail art="featured-robots" summary={summary}>
        {name}
      </PageHero>
      <SectionNav label="Jump to a device class" wrap>
        {groups.map((group) => (
          <a key={group.id} href={"#" + group.id}>
            {group.name}
          </a>
        ))}
      </SectionNav>
      {groups.map((group) => (
        <section key={group.id} className={styles.group}>
          <SectionHeading id={group.id} meta={group.devices.length}>
            {group.name}
          </SectionHeading>
          <p>{group.intro}</p>
          <ResourceGrid>
            {group.devices.map((device, i) => (
              <article key={device.href}>
                <ResourceCard
                  item={device}
                  position={i}
                  eager={group === groups[0] && i < 3}
                />
                <div className={styles.sources}>
                  <span>Image: {device.credit}</span>
                  {device.official === device.github ? (
                    <a href={device.github}>Official site (GitHub)</a>
                  ) : (
                    <>
                      <MerchantLink href={device.official} name={device.title} placement="card">Official site</MerchantLink>
                      <a href={device.github}>GitHub</a>
                    </>
                  )}
                </div>
              </article>
            ))}
          </ResourceGrid>
        </section>
      ))}
      <p>
        Featured build: the <a href="/guides/esp32-iphone-agent">ESP32 iPhone Agent guide</a> shows how a XIAO ESP32S3 lets an AI control a stock iPhone.
      </p>
      <FeaturedSlot path="/collections/ai-hardware" />
      <CollectionNav current="ai-hardware" label="Related collections">
        {null}
      </CollectionNav>
    </div>
  );
}
