import { PillarBacklink } from "@/components/PillarBacklink";
import { ReadingLayout } from "@/components/ReadingKit";
import { ActionLink } from "@/components/ShellKit";
import { Checklist, RobotScene } from "@/components/RobotLab";
import { PathPicker } from "./PathPicker";
import { base, pageInfo } from "@/lib";
import { hub, learn, physicalPages } from "@/lib/physical-ai";
import { Schema } from "@/components/Schema";
import { PageHero, Breadcrumb, SectionNav } from "@/components/PageKit";
import { CardGrid, Panel, SectionHeading } from "@/components/LibraryKit";
import { Copy } from "@/components/Copy";
import { BuildPack } from "@/components/BuildPack";
export const metadata = pageInfo(learn);
const paths = [
  [
    "Desktop arm",
    "/discoveries/therobotstudio--so-arm100",
    "Move a foam cube between two marks with an SO-101. Clamp the base, empty the gripper and record a slow LeRobot demo.",
    "List the printed links, matching leader and follower servos, bus adapter, supply and camera. Propose a test that catches a reversed joint before torque is enabled.",
  ],
  [
    "Mobile robot",
    "/physical-ai/lekiwi",
    "Make LeKiwi stop at a printed marker. Lift the wheels, park the arm and cover the camera to test a lost marker.",
    "Draw the data path from a camera to a marker detector to the wheel controller. Require a stop on a stale frame or missing detection. Include a physical power cutoff.",
  ],
  [
    "Walking robot",
    "/microduck",
    "Teach Microduck to stand and take one supported step. Simulate before printing and support it in early powered tests.",
    "Separate the reference board and printable body from my proposed changes. Give me a simulation plan for standing, then one step. Log falls and include a rollback to the last stable pose.",
  ],
];
const steps = [
  [
    "Define one behavior",
    "A physical AI device senses, decides and acts. Start with a camera, a cube and two desk marks. Success is one clean transfer inside the marks.",
    "Write a one-page brief with one observable goal, a no-motion fallback and five test cases.",
    "/blueprint",
    "Hardware Blueprint",
  ],
  [
    "Choose a platform",
    "Reuse a documented robot or kit. A custom build needs a printer, a matching motor controller and a motor-rated supply. Note the assembly revision.",
    "Compare my parts with the reference build. Flag incompatible connectors, missing tools and unknown ratings.",
    "/build-finder",
    "Build Finder",
  ],
  [
    "Design the board and body",
    "This is vibe manufacturing: describe a change in chat and get an editable board and body. Start with a camera mount on the reference design. Measure holes and leave room for plugs, moving links and a screwdriver.",
    "Generate a dimensioned CAD sketch and a KiCad wiring table from my measurements. Cite each pin, voltage and current limit. Mark missing values unknown and wait before generating fabrication files.",
    "/software/solidcraft",
    "Design a body in SolidCraft",
  ],
  [
    "Make and assemble",
    "Run electrical and layout checks and inspect layers and drills. Print a coupon (just the mounting holes) to check fit. Assemble without glue and check cables through full travel. With power off, check polarity and shorts. Keep motor power isolated during logic checks.",
    "Review this parts list, board plot and slicer preview. Identify reversed connectors, trapped supports and pinch points. Give me an assembly order with checks.",
    "/software/pcbx",
    "Inspect PCB files",
  ],
  [
    "Simulate the motion",
    "Load the robot in a simulator with the reference joint limits. Replay a short path slowly, then block it with the desk. A simulated pass still needs a real test.",
    "Write a simulation checklist for neutral pose, joint direction, collisions and a missing camera frame. State what the simulation cannot validate.",
    "/discoveries/google-deepmind--mujoco",
    "Explore MuJoCo",
  ],
  [
    "Teach or connect a model",
    "A policy decides the robot's next move. Teach one in LeRobot from demos at varied cube positions, holding whole trials back for testing, or load a checkpoint (a saved model). A vision-language-action model turns an image and a request into movement. Check camera names, units and joint order first.",
    "Compare my recorded observations with the model input specification. Show how to log predicted actions without forwarding them to motors.",
    "/projects/huggingface--lerobot",
    "Learn with LeRobot",
  ],
  [
    "Deploy with motion disabled",
    "Install the controller for your exact board and save the firmware and calibration. Run the model on recorded inputs first. A separate controller rejects stale or out-of-range commands. Test the stop switch without the model.",
    "Plan a dry run with motor power disconnected. Log timestamps, requested movement, rejected commands and the reason for every stop.",
    "/products/nvidia-jetson-orin-nano-super-developer-kit",
    "Explore onboard compute",
  ],
  [
    "Test and revise",
    "Clear the area, restrain the base, keep hands off joints and remove drone propellers. Use a current-limited supply where suitable and keep a physical disconnect in reach. Try one slow move. Cut power on any unexpected movement, heat or noise.",
    "Make a test sheet for five trials including a missing target and lost connection. Record successes, misses, unsafe motion and recovery. Change one variable before repeating.",
    "/build-logs",
    "Record a bench test",
  ],
];
export default function Learn() {
  return (<>
    <>
      <Schema
        path={learn}
        objects={[
          {
            "@type": "HowTo",
            name: physicalPages[1].name,
            step: steps.map(([name, text], i) => ({
              "@type": "HowToStep",
              name,
              text,
              url: base + learn + "#step-" + (i + 1),
            })),
          },
        ]}
      />
      <Breadcrumb parent={[hub, "Physical AI"]}>Beginner path</Breadcrumb>
      <PageHero
        detail
        art="featured-hero"
        summary={physicalPages[1].summary}
        details={
          <>
            <div className="pa-actions">
              <ActionLink primary href="#starters" className="pa-primary">
                Choose a starter build <span>↓</span>
              </ActionLink>
              <a href="#step-1">Start at step one</a>
            </div>
            <RobotScene art="learning-hero" />
          </>
        }
      >
        {physicalPages[1].name}
      </PageHero>

      <ReadingLayout
        items={[
          ["starters", "First build"],
          ["first-build", "Checklist"],
          ["step-1", "Instructions"],
          ["pack", "Build pack"],
        ]}
      >
        <SectionHeading id="starters">Pick a first build</SectionHeading>
        <PathPicker>
          {paths.map(([name, href, goal, request]) => (
            <article key={name}>
              <h3>
                <a href={href}>{name}</a>
              </h3>
              <p>{goal}</p>
              <Copy
                label="Copy starter pack"
                value={[
                  "Act as my hardware tutor. Ask about my tools, skill level and exact device revision first. Work through one stage at a time and wait for test results. Never assume undocumented wiring or limits.",
                  goal,
                  request,
                  ...steps.map(
                    ([title, , prompt, url]) =>
                      title + ": " + prompt + "\n" + base + url,
                  ),
                  base + href,
                ].join("\n\n")}
              />
            </article>
          ))}
        </PathPicker>
        <div id="first-build">
          <Checklist id="first-build" tasks={steps.map((s) => s[0])} />
        </div>
        <SectionHeading>From idea to first movement</SectionHeading>
        <ol className="pa-timeline">
          {steps.map(([title, text, prompt, href, label], i) => (
            <li key={title}>
              <span aria-hidden="true">0{i + 1}</span>
              <Panel key={title} id={"step-" + (i + 1)} title={title}>
                <p>{text}</p>
                <blockquote>
                  <strong>Ask your AI assistant</strong>
                  <br />
                  {prompt}
                </blockquote>
                <Copy label="Copy prompt" value={prompt} />{" "}
                <a href={href}>{label}</a>
              </Panel>
            </li>
          ))}
        </ol>
        <SectionHeading id="pack">Microduck build pack</SectionHeading>
        <BuildPack slug="pollen-robotics--microduck" />
        <CardGrid
          items={[
            { href: hub, title: "Browse the directory" },
            { href: "/lessons", title: "Try a motion lesson" },
            {
              href: "/projects/mfranzon--print3d",
              title: "Prepare a print with AI",
            },
          ]}
        />
        <SectionNav label="Learning path">
          <a href="/lessons/microduck">Try a virtual step</a>
          <a href="/directory/board">PCB tools</a>
          <a href="/directory/body">CAD</a>
          <a href="/additive-manufacturing">3D printing</a>
          <a href="/build-packs">All build packs</a>
        </SectionNav>
      </ReadingLayout>
    </>
  <PillarBacklink path="/physical-ai/learn" /></>);
}
