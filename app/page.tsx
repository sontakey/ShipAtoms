import { PlatformShelf } from "@/components/PlatformShelf";
import { Features } from "@/components/Features";
import { Arrow } from "@/components/Arrow";
import Hero from "@/components/Hero";
import { Schema } from "@/components/Schema";
import { all, group, sitesList } from "@/lib/catalog";
import { Cards } from "@/components/Cards";
import { pageInfo } from "@/lib";
import Pipeline from "@/components/Pipeline";
import { pipeline } from "@/lib/resources";
export const metadata = pageInfo("/");
export default function Home() {
  return (
    <>
      <link
        rel="preload"
        as="image"
        media="(max-width: 740px)"
        href={all[0].img}
        fetchPriority="high"
      />
      <Schema path="/" />
      <Hero />
      <div className="wrap">
        <section className="shelf" id="projects">
          <div className="shelftop">
            <h2>
              Project library <small>{all.length}</small>
            </h2>
            <a href="/directory">
              View directory <Arrow />
            </a>
          </div>
          <Cards items={all.slice(0, 3)} />
          <div className="pills">
            <a href="/products">Products</a>
            <a href="/software">Software</a>
            <a href="/platforms">Hardware platforms</a>
            <a href="/esp32-projects">
              ESP32 projects · {group("ESP32").length}
            </a>
            <a href="/additive-manufacturing">
              Additive manufacturing · {group("Additive").length}
            </a>
            <a href="/fab-mcps">MCPs · {group("MCP").length}</a>
          </div>
        </section>
        <PlatformShelf />
        <Pipeline steps={pipeline} />
        <section id="pillars" className="shelf">
          <div className="shelftop">
            <h2>
              From a circuit
              <br />
              to a finished part
            </h2>
            <a href="/directory">
              Directory <Arrow />
            </a>
          </div>
          <p>Start with the part of the build you’re working on.</p>
          <Features />
        </section>
        <section id="tools" className="shelf">
          <div className="shelftop">
            <h2>Hardware tools</h2>
            <a href="/tools">
              All tools <Arrow />
            </a>
          </div>
          <Features tools />
        </section>
        <section className="shelf" id="workspaces">
          <div className="shelftop">
            <h2>Design workspaces</h2>
            <a href="/vibe-manufacturing">
              Explore all <Arrow />
            </a>
          </div>
          <div className="studio-split">
            <div>
              <h3>Start with a design file.</h3>
              <p>
                Compare circuit languages and see how each workspace handles a
                board change.
              </p>
              <div className="flex gap-3 flex-wrap">
                <a className="btn primary" href="/guides/code-first-eda">
                  Read the guide
                </a>
                <a className="btn" href="/compare">
                  Compare tools
                </a>
              </div>
            </div>
            <img
              width={1120}
              height={660}
              loading="lazy"
              alt="Phosphor circuit layers"
              src="/layers.webp"
            />
          </div>
          <Cards items={[sitesList[0], sitesList[1], sitesList[5]]} />
        </section>
      </div>
    </>
  );
}
