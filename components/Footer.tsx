import { Brand } from "./Navigation";
import { Icon } from "./Icon";
import Subscribe from "./Subscribe";
import styles from "./Footer.module.css";

const groups = [
  {
    title: "Directory",
    icon: "model",
    links: [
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
      ["All tools", "/tools"],
      ["ESP32 build planner", "/esp32-build-planner"],
      ["ESP32 pinout", "/tools/esp32-pinout"],
      ["Heat-set insert calculator", "/tools/heat-set-insert-calculator"],
      ["Fab estimator", "/tools/fab-estimator"],
    ],
  },
  {
    title: "Learn",
    icon: "docs",
    links: [
      ["Blog", "/blog"],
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
      ["About", "/about"],
      ["Author Map", "/authors"],
      ["GitHub", "https://github.com/sontakey/ShipAtoms"],
    ],
  },
] as const;

export default function Footer() {
  return (
    <footer className={`wrap ${styles.footer}`}>
      {process.env.SUBSCRIBE_WEBHOOK_URL?.startsWith("https://") && (
        <Subscribe active />
      )}
      <div className={styles.grid}>
        <div className={styles.intro}>
          <Brand />
          <p>
            Explore open hardware, check a pinout, or find a case that fits your
            board.
          </p>
        </div>
        <nav aria-label="Footer" className={styles.groups}>
          {groups.map(({ title, icon, links }) => (
            <div key={title}>
              <h2>
                <Icon kind={icon} />
                {title}
              </h2>
              <ul>
                {links.map(([label, href]) => (
                  <li key={href}>
                    <a href={href}>
                      {label}
                      {label === "GitHub" && <Icon kind="github" />}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className={styles.meta}>
        <span>© ShipAtoms</span>
        <a href="/sitemap-html">Site map</a>
        <a href="/sitemap.xml">Sitemap XML</a>
        <a href="/llms.txt">llms.txt</a>
      </div>
    </footer>
  );
}
