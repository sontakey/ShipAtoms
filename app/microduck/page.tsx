import { FeaturedSlot } from "@/components/FeaturedSlot";
import { Download } from "@/components/Download";
import { PillarBacklink } from "@/components/PillarBacklink";
import { pageInfo } from "@/lib";
import { DemoStrip } from "@/components/DemoStrip";
import { SectionNav } from "@/components/PageKit";
import { Purchase } from "@/components/Purchase";
import { BuildPack } from "@/components/BuildPack";
import { SectionHeading } from "@/components/LibraryKit";
import { Schema } from "@/components/Schema";
import { projects } from "@/lib/catalog";
import { products, software } from "@/lib/bench";
import { Hero, Family, Directory } from "./Play";
import "./duck.css";
const url = "https://pollen-robotics.com/microduck/",
  repo = "https://github.com/pollen-robotics/microduck",
  hf = "https://huggingface.co/",
  space = hf + "spaces/pollen-robotics/microduck-";
const info = pageInfo("/microduck");
const title =
    "Microduck guide to joints, firmware and RL | ShipAtoms",
  description =
    "Explore Pollen Robotics’ articulated Microduck model, learn how its 50 Hz controller works and find MuJoCo tutorials, printable builds and community hacks.";
export const metadata = {
  ...info,
  twitter: {...info.twitter, title, description, images:["/products/pollen-robotics-microduck.webp"]},
  title,
  description,
  alternates: { canonical: "/microduck" },
  openGraph: {
    ...info.openGraph,
    title,
    description,
    url: "/microduck",
    images: [{url:"/products/pollen-robotics-microduck.webp",alt:"Pollen Robotics Microduck"}],
  },
};
const faq = [
  [
    "Is Microduck open-source hardware?",
    "No. Apache-2.0 covers the SDK, MuJoCo and mjlab simulation, training scripts, seven policies and sim-to-real workflow. Pollen keeps the mechanical and electronic design files proprietary.",
  ],
  [
    "Can I train on a Mac without CUDA?",
    "Yes. Jonathan Hawkins’ microduck-lab runs training on a Mac and lets you watch in a browser. Start with a short run and inspect foot placement before extending it.",
  ],
  [
    "Can I print my own duck?",
    "Open Duck Mini publishes hardware designs. XGO-Duck uses an Arduino UNO Q. For a Feetech HD-1910 build, see fanhao375’s replica and its separate SolidWorks files. Check each license and use the parts list for that build.",
  ],
  [
    "Microduck, Open Duck Mini or Reachy Mini?",
    "Pick Microduck to walk with the included controller, Open Duck Mini to build the mechanism yourself, or Reachy Mini for an expressive desktop companion.",
  ],
];
const details = [
  [
    "15 moving joints",
    "Five per leg, four in the neck and head, one in the grasping beak. All 15 Robotis Dynamixel XL330-M288-T servos share one daisy-chained bus. Steel ball bearings support the joints. Both hip pitches, both knees and neck pitch use metal gears.",
  ],
  [
    "50 Hz control",
    "A Rockchip RK3566 runs the learned policy onboard. It combines four Arm Cortex-A55 cores and an NPU accelerator with 1 GB LPDDR4X RAM and 64 GB eMMC. A heatsink and small fan cool the head.",
  ],
  [
    "64 depth zones",
    "A front camera has a red REC indicator. The face also houses an ST VL53L8CX 8 × 8 time-of-flight LiDAR and RGB flashlight. Two ST LSM6DSV16X motion sensors track the head and body.",
  ],
  [
    "Two NFC antennas",
    "The ST25R100 reader senses tags on top of the head and accessories such as the e-ink polaroid at the beak. Wi-Fi and Bluetooth handle wireless connections.",
  ],
  [
    "A voice of its own",
    "Microphones sit below the LiDAR. A 2 W mono speaker in the head plays a voice generated for each robot.",
  ],
  [
    "Up to three hours",
    "A removable NP-F550 camera battery supplies 7.2 V from a 3200 mAh lithium-ion pack. The robot stands 25 cm tall, measures 14 cm across and weighs 825 g.",
  ],
];
const rows = [
  ...projects
    .filter((p) => p.robotArt)
    .map((p) => ({
      ...pick(p),
      photo: p.robotArt,
      group: p.groups[1],
      summary: p.summary,
      href: "/projects/" + p.slug,
    })),
  ...software
    .filter((s) => s.topics.some((t) => t === "microduck") && !s.projectSlug)
    .map((s) => ({
      ...pick(s),
      photo: s.compatibleHardware[0],
      group: s.topics[1],
      summary: s.description,
      href: "/software/" + s.slug,
    })),
].sort((a, b) => b.stars - a.stars);
function pick({
  repo,
  stars,
  license,
  url,
}: {
  repo: string;
  stars: number;
  license: string;
  url: string;
}) {
  return { repo, stars, license, url };
}
function banner(id: string, label: string, name: string) {
  return (
    <div className={"mdBanner " + id}>
      <small>{label}</small>
      <SectionHeading>{name}</SectionHeading>
    </div>
  );
}
const matrix = [
  [
    "Microduck",
    "Controller-ready biped",
    "Train a gait",
    "/products/pollen-robotics-microduck",
  ],
  [
    "Open Duck Mini",
    "Open hardware ancestor",
    "Print the mechanism",
    "/products/open-duck-mini",
  ],
  [
    "Reachy Mini",
    "Desktop companion",
    "Explore expression",
    "/products/pollen-robotics-reachy-mini",
  ],
  ["XGO-Duck", "UNO Q biped", "Assemble 15 servos", "/products/xgo-duck"],
  [
    "StackChan",
    "M5Stack desktop robot",
    "Program an ESP32-S3",
    "/products/m5stack-stackchan",
  ],
  [
    "Mini Pupper",
    "MangDang quadruped",
    "Compare four-legged motion",
    "/software/mangdangroboticsclub--minipupper",
  ],
  [
    "Petoi Bittle / OpenCat",
    "Quadruped platform",
    "Explore OpenCat firmware",
    "/software/petoicamp--opencat-quadruped-robot",
  ],
  [
    "LeRobot",
    "Hugging Face software",
    "Work with policies and datasets",
    "/projects/huggingface--lerobot",
  ],
];
export default function Page() {
  return (<>
    <div className="wrap mdHub">
      <Schema
        path="/microduck"
        objects={[
          {
            "@type": "LearningResource",
            name: "Microduck",
            learningResourceType: "Interactive tutorial",
            description,
            image:
              "https://shipatoms.com/products/pollen-robotics-microduck.webp",
            url: "https://shipatoms.com/microduck",
          },
          {
            "@type": "FAQPage",
            mainEntity: faq.map(([name, text]) => ({
              "@type": "Question",
              name,
              acceptedAnswer: { "@type": "Answer", text },
            })),
          },
        ]}
      />
      <Hero />
      <a href="/build-finder?device=pollen-robotics-microduck">Find Microduck projects and software</a>
      <a href="/lessons/microduck">Inspect all 14 joints and program a gait</a>
      <p>
        3D model and kinematics by <a href={repo}>Pollen Robotics</a> ·{" "}
        <a href={space + "simulator"}>Microduck Simulator</a> ·{" "}
        <Download url="/models/microduck/ATTRIBUTION.txt">Apache-2.0</Download>. These poses
        illustrate joint motion. Use the simulator to test balance.
      </p>
      <SectionNav label="Microduck guide">
        <a href="/physical-ai">Physical AI</a>
        {[
          ["hardware", "Getting started"],
          ["hacks", "Tutorials"],
          ["arena", "How it works"],
          ["directory", "Projects"],
          ["compare", "Compare"],
          ["faq", "FAQ"],
        ].map(([id, n]) => (
          <a key={id} href={"#" + id}>
            {n}
          </a>
        ))}
        <a href="/collections/microduck">Microduck collection</a>
      </SectionNav>
      <DemoStrip category="microduck" />
      <section id="hardware">
        {banner("specs", "01 / Getting started", "Your first experiment")}
        <p>
          Start with a browser and a mouse. Rotate to a side view, select Sit
          &amp; Stand and watch the ankle compensate as the knee bends. Reset,
          then try Peck. Which joints move before the head dips?
        </p>
        <aside>
          <h3>Which hardware are you looking at?</h3>The simulator models a
          Raspberry Pi Zero 2 W, Robot HAT, XL330 servos and NP-F970 battery.
          The production robot below uses a different board and pack. Check your
          revision against the <a href={url + "hardware/"}>hardware guide</a>{" "}
          before wiring or printing mounts.
        </aside>
        <h3>Inside the production robot</h3>
        <div className="mdGrid">
          {details.map(([n, d]) => (
            <article key={n}>
              <h3>{n}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </section>
      <BuildPack slug="pollen-robotics--microduck" />
      <section id="hacks">
        {banner(
          "ecosystem",
          "02 / Tutorials and community hacks",
          "Modify one thing at a time",
        )}
        <div className="mdGrid">
          {[
            [
              "Program a tag",
              "Write a mode to an NFC tag, tap it against the head and check the selected mode before driving.",
              "NFC tutorial",
              repo + "/blob/main/docs/robot/nfc-tags.md",
            ],
            [
              "Experiment with firmware",
              "Run the robot services in MuJoCo first. Record the current version and read the rollback steps before installing a branch build.",
              "Development and update guides",
              repo + "/tree/main/docs",
            ],
            [
              "3D-print a mechanism",
              "For printable parts, start with Open Duck Mini, the project that inspired Microduck. Match the CAD revision to its servo list and test one bracket for clearance.",
              "Open Duck Mini files",
              "https://github.com/apirrone/Open_Duck_Mini",
            ],
            [
              "Remix a gesture",
              "Choose a community move below. Compare the timing of the head and hips, then shorten one motion and replay it in simulation.",
              "Community projects",
              "#directory",
            ],
          ].map(([n, d, l, h]) => (
            <article key={n}>
              <h3>{n}</h3>
              <p>{d}</p>
              <a href={h}>{l}</a>
            </article>
          ))}
        </div>
      </section>
      <section id="arena">
        {banner("arena", "03 / Reinforcement learning", "How Microduck works")}
        <p>
          The simulator controls 14 degrees of freedom. Each leg has three hip
          axes, a knee and an ankle. Neck pitch and three head axes make four
          more. The physical beak adds a separate actuator.
        </p>
        <p>
          MuJoCo advances physics every 5 milliseconds. Every fourth step, a
          trained ONNX policy reads the robot state and movement command and
          sets new joint targets. That gives 50 decisions per second. Walking
          alternates foot contact. Rollers change the contact geometry and use a
          dedicated driving policy.
        </p>
        <div className="mdLinks">
          <a href={repo + "/blob/main/docs/design/architecture.md"}>
            Read the architecture
          </a>
          <a href={repo + "/blob/main/docs/robot/cheatsheet.md"}>
            Robot commands
          </a>
        </div>
        <div className="mdGrid">
          {[
            [
              "01 / Simulate",
              "Try a movement in the browser. Watch the feet through a full stride.",
              "Web simulator",
              space + "simulator",
            ],
            [
              "02 / Train",
              "Choose a reward in mjlab and train in MuJoCo. Replay the policy under different starting conditions.",
              "Training environments",
              "https://github.com/pollen-robotics/microduck_rl",
            ],
            [
              "03 / Transfer",
              "Check joint order and limits against the SDK before testing a policy at 50 Hz on the robot.",
              "Robot stack",
              "https://github.com/pollen-robotics/microduck",
            ],
          ].map(([n, d, l, h]) => (
            <article key={n}>
              <h3>{n}</h3>
              <p>{d}</p>
              <a href={h}>{l}</a>
            </article>
          ))}
        </div>
        <h3>
          <a href={space + "arena"}>Microduck Arena</a>
        </h3>
        <p>
          Six server-scored events. Season podiums earn 250, 150 and 100 points.
        </p>
        <div className="mdGrid">
          {[
            "Sprint / 2 m",
            "Hill Climb / 1.5 m at 8°",
            "Roller Sprint / 2 m",
            "Sock Heist / 6 m",
            "Tug of War / live Fridays",
            "Got a Talent / public vote",
          ].map((n) => (
            <article key={n}>{n}</article>
          ))}
        </div>
        <h3>Community moves</h3>
        <p>
          Likes and available 30-day download counts as of December 27, 2026.
        </p>
        <div className="mdGrid">
          {[
            "Flamingo cycle / RemiFabre / 34 likes / 454 downloads",
            "Happy hop / joanfox / 6 likes",
            "Mad spin / bluepanda / 5 likes",
            "Moonwalk backward / fffiloni / 4 likes / 222 downloads",
            "Polite bow / fffiloni / 3 likes / 160 downloads",
            "Running / zhoumiaosen / 2 likes / 129 downloads",
          ].map((n) => (
            <article key={n}>{n}</article>
          ))}
        </div>
        <div className="mdLinks">
          {[
            ["Emotions dataset", "datasets/pollen-robotics/microduck-emotions"],
            ["Dynamic Manipulation Suite", "Raghav-16/Microduck_Manipulation"],
            ["Duck detector", "pngwn/microduck-detector"],
            ["Swing", "HannesVonEssen/microduck-swing"],
            [
              "NVIDIA · Isaac Sim and Jetson Orin Nano",
              "blog/nvidia/from-prompt-to-action-agentic-control-of-microduck",
            ],
          ].map(([n, h]) => (
            <a key={n} href={hf + h}>
              {n}
            </a>
          ))}
        </div>
      </section>
      <section id="directory">
        {banner("ecosystem", "04 / Hacker directory", "Build your own flock")}
        <p>
          GitHub stars as of December 27, 2026. Each build has its own parts and
          licensing terms. <a href="https://awesomeducks.com/">Awesome Ducks</a>{" "}
          · <a href="https://microduckrobot.org/diy/">DIY guide</a>
        </p>
        <Directory rows={rows} />
        <h3>More from Antoine Pirrone</h3>
        <div className="mdLinks">
          {[
            "microduck_maploc_rs",
            "microduck_pet_detect",
            "microduck_app",
            "microduck_kinematics_rs",
            "microduck_sounds",
          ].map((name) => (
            <a key={name} href={"https://github.com/apirrone/" + name}>
              {name}
            </a>
          ))}
        </div>
      </section>
      <section id="compare">
        {banner("compare", "05 / Robot family", "Meet the relatives")}
        <Family />
        <p>
          Antoine Pirrone’s Open Duck Mini came first. Reachy Mini, Pollen’s
          desktop sibling, has shipped over 10,000 units. XGO-Duck takes the
          printable route.
        </p>
        <table>
          <thead>
            <tr>
              <th>Platform</th>
              <th>Format</th>
              <th>Try this</th>
            </tr>
          </thead>
          <tbody>
            {matrix.map(([n, d, t, h]) => (
              <tr key={n}>
                <td>
                  <a href={h}>{n}</a>
                </td>
                <td>{d}</td>
                <td>{t}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section id="faq">
        <small>06 / Field notes</small>
        <SectionHeading>Before you start</SectionHeading>
        <a href="/projects/pollen-robotics--microduck#build-logs">Read Microduck build logs</a>
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
      <FeaturedSlot path="/microduck" />
      <Purchase boards={products.filter(p => p.slug === "pollen-robotics-microduck")} />
    </div>
  <PillarBacklink path="/microduck" /></>);
}
