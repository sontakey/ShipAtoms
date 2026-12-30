import { PillarBacklink } from "@/components/PillarBacklink";
import { ReadingLayout } from "@/components/ReadingKit";
import { ActionLink } from "@/components/ShellKit";
import { Checklist, KnowledgeCheck, RobotScene } from "@/components/RobotLab";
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
    "Move a foam cube between two marks with an SO-101. Clamp the base and start with an empty gripper. Record a slow demonstration in LeRobot.",
    "List the printed links, matching leader and follower servos, bus adapter, supply and camera. Propose a test that catches a reversed joint before torque is enabled.",
  ],
  [
    "Mobile robot",
    "/physical-ai/lekiwi",
    "Make LeKiwi stop at a printed marker. Start with the wheels lifted and the arm parked. Cover the camera to test what happens when the marker disappears.",
    "Draw the data path from a camera to a marker detector to the wheel controller. Require a stop on a stale frame or missing detection. Include a physical power cutoff.",
  ],
  [
    "Walking robot",
    "/microduck",
    "Teach Microduck to stand, then take one supported step. Try the virtual robot before printing any parts. Keep the robot supported during initial powered tests.",
    "Separate the reference board and printable body from my proposed changes. Give me a simulation plan for standing, then one step. Log falls and include a rollback to the last stable pose.",
  ],
];
const steps = [
  [
    "Define one behavior",
    "A physical AI device senses something, makes a decision and acts. Start with a camera, a cube and two marks on a desk. Your first success is one transfer without touching the table or moving outside the marked area.",
    "Write a one-page brief with one observable goal, a no-motion fallback and five test cases.",
    "/blueprint",
    "Hardware Blueprint",
  ],
  [
    "Choose a platform",
    "Reuse a documented robot. Pick a kit if you want to learn control first. For a custom build, check access to a printer, a compatible motor controller and a supply rated for the motors. Save the exact assembly revision.",
    "Compare my parts with the reference build. Flag incompatible connectors, missing tools and unknown ratings.",
    "/build-finder",
    "Build Finder",
  ],
  [
    "Design the board and body",
    "This is vibe manufacturing. Describe the change in chat, then ask for an editable circuit board and printed body. Start by adding a camera mount to the reference design. Measure the holes and leave room for plugs, moving links and a tool to reach each screw.",
    "Generate a dimensioned CAD sketch and a KiCad wiring table from my measurements. Cite each pin, voltage and current limit. Mark missing values unknown and wait before generating fabrication files.",
    "/software/solidcraft",
    "Design a body in SolidCraft",
  ],
  [
    "Make and assemble",
    "Run electrical and layout checks, then inspect the board layers and drill holes. Print a small test piece with just the mounting holes. This sample, called a coupon, lets you check the fit without printing the whole body. Assemble the body without glue and check cables through the travel range. With power disconnected, inspect polarity and test for shorts. Keep motor power isolated during logic checks.",
    "Review this parts list, board plot and slicer preview. Identify reversed connectors, trapped supports and pinch points. Give me an assembly order with checks.",
    "/software/pcbx",
    "Inspect PCB files",
  ],
  [
    "Simulate the motion",
    "Load a matching robot description in a simulator. Set the joint limits from the reference. Replay a short path slowly. Add the desk as an obstacle and try a blocked path. A simulated success still needs a physical test.",
    "Write a simulation checklist for neutral pose, joint direction, collisions and a missing camera frame. State what the simulation cannot validate.",
    "/discoveries/google-deepmind--mujoco",
    "Explore MuJoCo",
  ],
  [
    "Teach or connect a model",
    "Record good examples from several cube positions. Keep entire trials aside for testing. A policy is how a robot decides what to do next. Use LeRobot to teach one by example, or load a checkpoint, a saved version of a trained model. A vision-language-action model predicts movement from an image and a request. Check camera names, units and joint order before trusting the output.",
    "Compare my recorded observations with the model input specification. Show how to log predicted actions without forwarding them to motors.",
    "/projects/huggingface--lerobot",
    "Learn with LeRobot",
  ],
  [
    "Deploy with motion disabled",
    "Install the controller for the exact board. Save the working firmware and calibration. Run the model on recorded inputs first. Reject stale commands and out-of-range targets in a separate controller. Verify the stop switch independently of the model.",
    "Plan a dry run with motor power disconnected. Log timestamps, requested movement, rejected commands and the reason for every stop.",
    "/products/nvidia-jetson-orin-nano-super-developer-kit",
    "Explore onboard compute",
  ],
  [
    "Test and revise",
    "Clear the area, restrain the base and keep hands away from joints. Remove drone propellers for bench tests. Use a current-limited supply where appropriate and keep a physical disconnect within reach. Try one slow movement. Cut power on unexpected movement, heat or noise.",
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
                      title + " — " + prompt + "\n" + base + url,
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
        <KnowledgeCheck phase="test" />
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
