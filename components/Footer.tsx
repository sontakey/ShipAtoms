import { Consent } from "./Consent";
import { pillars } from "@/lib/pillars";
import FooterCast from "./FooterCast";
import { FooterGroup } from "./FooterGroup";
import { platforms } from "@/lib/platforms";
import { Brand } from "./Navigation";
import { Icon } from "./Icon";
import Subscribe from "./Subscribe";
import styles from "./Footer.module.css";

const groups = [
  {
    title: "Directory",
    icon: "model",
    links: [
      ["Real demos", "/demos"],
      ["Hardware products", "/products"],
      ["PCB viewers and converters", "/pcb-tools"],
      ["Software and firmware", "/software"],
      ["Hardware platforms", "/platforms"],
      ["Physical AI", "/physical-ai"],
      ["AI Voice Assistants", "/collections/voice-assistants"],
      ["Open-Source Wearables", "/collections/open-wearables"],
      ["Newly added", "/new"],
      ["Submit a build", "/submit"],
      ["All projects", "/directory"],
      ["PCBs & boards", "/directory/board"],
      ["CAD & enclosures", "/directory/body"],
      ["Fabrication", "/directory/fab"],
      ["ESP32 projects", "/esp32-projects"],
      ["Additive manufacturing", "/additive-manufacturing"],
    ],
  },
  {
    title: "Tools",
    icon: "chip",
    links: [
      ["Build logs", "/build-logs"],
      ["AI hardware trends", "/trends"],
      ["Weekly Top 10", "/top"],
      ["Category leaders", "/leaders"],
      ["Monthly picks", "/picks"],
      ["Hardware news", "/news"],
      ["Daily five", "/trends/daily"],
      ["ShipAtoms MCP", "/mcp"],
      ["Pinouts & wiring", "/pinouts"],
      ["Firmware Hub", "/flash"],
      ["Build packs", "/build-packs"],
      ["Build finder", "/build-finder"],
      ["Hardware blueprint", "/blueprint"],
      ["Creator badges", "/badges"],
      ["Hardware build planner", "/build-planner"],
      ["All tools", "/tools"],
      ["ESP32 build planner", "/esp32-build-planner"],
      ["ESP32 pinout", "/tools/esp32-pinout"],
      ["Heat-set insert calculator", "/tools/heat-set-insert-calculator"],
      ["Fab estimator", "/tools/fab-estimator"],
      ["Fab MCPs", "/fab-mcps"],
    ],
  },
  {
    title: "Learn",
    icon: "docs",
    links: [
      ["Build guides", "/guides"],
      ["Reference charts", "/charts"],
      ["Comparisons", "/compare"],
      ["Glossary", "/glossary"],
      ["Vibe manufacturing", "/vibe-manufacturing"],
    ],
  },
  {
    title: "ShipAtoms",
    icon: "map",
    links: [
      ["Demo reels", "/reels"],
      ["About", "/about"],
      ["FAQ", "/faq"],
      ["Advertise", "/advertise"],
      ["Hardware research", "/research"],
      ["Project badges", "/badges"],
      ["Catalog data", "/data"],
      ["Blog", "/blog"],
      ["Field Notes", "/newsletter"],
      ["Author Map", "/authors"],
      ["GitHub", "https://github.com/sontakey/ShipAtoms"],
    ],
  },
] as const;

const topics = [
  {
    title: "PCB design",
    links: [
      ["Design a PCB in KiCad", "/blog/prompt-to-pcb-design"],
      ["AI PCB tools compared", "/blog/ai-pcb-design-tools"],
      ["Trace width & current", "/charts/pcb-trace-width-current-chart"],
      ["Order a PCB from JLCPCB", "/blog/how-to-order-pcb-from-jlcpcb"],
    ],
  },
  {
    title: "ESP32",
    links: [
      ["First ESP32 projects", "/blog/esp32-projects-for-beginners"],
      ["Home Assistant projects", "/blog/esp32-home-assistant-projects"],
      ["ESP32 family chart", "/charts/esp32-family-comparison-chart"],
      ["ESP32-S3 vs ESP32-C3", "/compare/esp32-s3-vs-esp32-c3"],
    ],
  },
  {
    title: "CAD & 3D printing",
    links: [
      ["Text to CAD", "/blog/text-to-cad"],
      ["Your first 3D print", "/blog/3d-printing-for-beginners"],
      ["Design an enclosure", "/blog/3d-printed-enclosure"],
      ["3D print tolerances", "/charts/3d-print-tolerance-chart"],
    ],
  },
  {
    title: "Hardware terms",
    links: [
      ["Four-layer stackup", "/glossary/4-layer-stackup"],
      ["ERC & DRC checks", "/glossary/erc-drc"],
      ["Gerber files", "/glossary/gerbers"],
      ["Heat-set inserts", "/glossary/heat-set-insert"],
    ],
  },
] as const;

export default function Footer() {
  return (
    <footer className={`wrap ${styles.footer}`}>
      <div id="newsletter">
        <Subscribe source="footer" />
      </div>
      <div className={styles.intro} id="footer-animation">
        <div>
          <Brand />
          <h2>
            From bits
            <br />
            to atoms<span>.</span>
          </h2>
          <p>
            Explore open hardware, compare design tools and learn to build your
            own boards and parts.
          </p>
        </div>
        <FooterCast />
      </div>
      <nav aria-label="Footer" className={styles.groups}>
        {groups.map(({ title, icon, links }) => (
          <FooterGroup
            key={title}
            title={
              <>
                <Icon kind={icon} />
                {title}
              </>
            }
          >
            {links.map(([label, href]) => (
              <li key={href}>
                <a href={href}>
                  {label === "GitHub" && <Icon kind="github" />}
                  {label}
                </a>
              </li>
            ))}
          </FooterGroup>
        ))}
      </nav>
      <nav className={styles.platforms} aria-label="Hardware platforms">
        <h2>
          Hardware
          <br />
          platforms
        </h2>
        {platforms.map((p) => (
          <a key={p.slug} href={"/platforms/" + p.slug}>
            <img
              src={`/logos/${p.slug}.${["arduino", "adafruit"].includes(p.slug) ? "svg" : "png"}`}
              alt=""
              width="42"
              height="34"
              loading="lazy"
            />
            {p.name}
          </a>
        ))}
      </nav>
      <nav className={styles.reading} aria-labelledby="footer-reading">
        <h2 id="footer-reading">Guides & references</h2>
        <div className={styles.topics}>
          <FooterGroup title="Build guides" topic>
            {pillars.map(p => <li key={p.href}><a href={p.href}>{p.label}</a></li>)}
          </FooterGroup>
          {topics.map(({ title, links }) => (
            <FooterGroup key={title} title={title} topic>
              {links.map(([label, href]) => (
                <li key={href}>
                  <a href={href}>{label}</a>
                </li>
              ))}
            </FooterGroup>
          ))}
        </div>
      </nav>
      <div className={styles.meta}>
        <span>© ShipAtoms</span>
        <a href="/privacy">Privacy</a>
        <a href="/pcb-art/terms">Terms of sale</a>
        <a href="/pcb-art/shipping">Shipping</a>
        <a href="/pcb-art/returns">Returns</a>
        <Consent />
        <a href="/sitemap-html">Site map</a>
        <a href="/sitemap.xml">Sitemap XML</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="/llms-full.txt">llms-full.txt</a>
      </div>
    </footer>
  );
}
