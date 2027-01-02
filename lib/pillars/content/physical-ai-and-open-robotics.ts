import type { Resource } from "../../resources";

export const guide: Resource = {
  "section": "guides",
  "slug": "physical-ai-and-open-robotics",
  "title": "Open source robotics and physical AI hardware",
  "answer": "Physical AI links seeing, deciding and moving. A camera sees a block, a learned policy predicts the gripper move, and motors move the arm. Open source robotics lets you study and change the designs and code behind that loop, under each project's license. Start with a clamped desktop arm, a fixed camera and one repeatable pickup.",
  "art": "layers",
  "link": "/physical-ai",
  "headers": [
    "Platform",
    "What you control",
    "What you can learn",
    "First check"
  ],
  "rows": [
    [
      "SO-101 and SO-ARM100",
      "A desktop arm and gripper",
      "Joint calibration and demonstration recording",
      "Confirm the servo ratios and printed parts match the revision"
    ],
    [
      "LeKiwi",
      "A wheeled base carrying an arm",
      "Coordinating base motion with reach",
      "Test the wheels on a secure stand"
    ],
    [
      "Microduck",
      "A small expressive robot",
      "How motion and timing convey a response",
      "Check linkage clearance at reduced speed"
    ],
    [
      "StackChan",
      "A screen and articulated head",
      "Coordinating gaze, expression and sound",
      "Check the cable loop through the full travel"
    ],
    [
      "OpenCat",
      "A walking quadruped",
      "How joint offsets affect foot placement",
      "Support the body before testing a leg"
    ],
    [
      "ArduPilot and PX4",
      "Vehicle control software for supported hardware",
      "Navigation, stabilization and failsafe behavior",
      "Start in simulation and remove propellers for bench work"
    ]
  ],
  "notes": [
    [
      "Which robot will teach you what you want to know?",
      "Choose by the action you want to see. An arm and a fixed tray suit sorting two shapes. A small moving head can look toward a sound. A rover can find a doorway. Browse the [physical AI projects](/physical-ai) by action, and decide how you will judge success before you pick a camera or computer."
    ],
    [
      "What makes a robot use a learned policy?",
      "A fixed program closes the gripper at set coordinates. Move the block a few centimeters and it closes on air. A learned policy is a model that picks actions, such as the next joint targets, from images and joint positions. To compare them, move the block to several marked spots and count deposits in the tray."
    ],
    [
      "SO-101, SO-ARM100 and the LeRobot ecosystem",
      "For an open source robot arm, start with the SO-ARM100 repository and read the section for your exact generation. SO-101 updates the SO-100 family, and parts vary by version. The leader is the arm you move by hand; the follower is the powered arm that copies it.\n\nHugging Face’s LeRobot controls supported robots, records demonstrations, trains policies and runs evaluations. Note the hardware revision and software version together."
    ],
    [
      "### When LeKiwi is worth the extra work",
      "LeKiwi puts an arm on a mobile base, so you can reach a second work area. But every target shifts relative to the arm. Practice the pickup parked against a fixed stop, then practice driving to the stop with the arm stowed. Combine them only once both work. A few degrees of parking error can miss a narrow bin."
    ],
    [
      "Microduck and StackChan make timing visible",
      "A companion robot teaches timing before you train anything. [Microduck](/microduck) and the [Microduck lessons](/lessons/microduck) show how a small move changes a response. On a moving head, show a face, turn toward a button and play a sound, then swap the order. The [StackChan collection](/collections/stackchan) and [StackChan lessons](/lessons/stackchan) cover enclosures, screen placement and cable routing."
    ],
    [
      "Walking robots, rovers and aircraft",
      "OpenCat gets you into small quadrupeds. One joint’s neutral error moves a foot and can tilt the body. A rover skips balance while you learn steering and obstacle detection.\n\nArduPilot and PX4 are flight control software for several vehicle types; check their supported controllers. See the [drone and rover collection](/collections/ai-drones-rovers) for hardware. For aircraft, learn the simulator and failsafe procedures before any powered flight."
    ],
    [
      "What an open design actually gives you",
      "Check the license for the mechanical files, board, firmware and trained model separately. You need editable geometry, not just a printable mesh, to move a mounting hole. The parts list should name the motor voltage, gear ratio and connector type. Save the revision identifiers. If the video and drawing show different horns or brackets, resolve it before printing six copies."
    ],
    [
      "How a smart bus servo moves a joint",
      "A servo packs a motor, gears, position feedback and control electronics. Smart bus servos share one line, and each answers to its own address, so the controller can read a joint’s position and send a target.\n\nSO arm builds use Feetech STS3215 variants; check the supply rating and ratio for each position. ROBOTIS Dynamixel is another family. Similar plugs do not mean matching voltage, wiring or protocol."
    ],
    [
      "### How much torque does the shoulder need?",
      "Torque is turning force. A 100 gram object held 20 cm out adds about 0.1 × 9.81 × 0.2 = 0.196 newton meters. Add the same term for the gripper, links and motors: mass times gravity times horizontal distance. Then allow for acceleration and holding time.\n\nStall torque is measured with the motor held still. It does not tell you what the joint can hold continuously without overheating."
    ],
    [
      "### When brushless actuators make sense",
      "A brushless joint can combine a motor, encoder, gearbox and current driver. It gives responsive torque control, but you set up feedback, current limits and fault handling; some integrated units do it for you. For a desktop pickup, a smart servo is simpler. For a leg that absorbs landings, check impact limits, thermal data and transmission, not peak torque."
    ],
    [
      "Choose the computer by timing the whole loop",
      "A Raspberry Pi 5 runs the camera, communication and robot software for many small builds. A Jetson module helps when your model uses NVIDIA’s GPU software. A Hailo accelerator runs compatible compiled networks beside a host; check operator support for your model first.\n\nAn ESP32-S3 handles simple camera and control tasks in less memory. Try the [ESP32 beginner projects](/blog/esp32-projects-for-beginners) to read and report a switch without a larger computer."
    ],
    [
      "### Where inference time disappears",
      "Time the loop from camera exposure to first motor response. Queued frames, resizing, moving data and servo commands all add delay. At 0.2 meters per second, a target moves 30 mm in 150 milliseconds; compare that with your gripper opening. The [edge vision projects](/collections/edge-ai-vision) and [local computing examples](/collections/local-ai-devices) show where capture and decisions happen."
    ],
    [
      "Give the camera a useful view",
      "Mount a fixed camera that sees the pickup area and the inside of the tray. Close the gripper over the block and check the image. If the fingers hide the object, add a wrist camera whose cable flexes without pulling the joint.\n\nA contact switch can sense when the fingers touch. See the [TinyML sensor collection](/collections/tinyml-sensors) for small signals near the mechanism."
    ],
    [
      "Plan what happens when power fails",
      "Use a motor supply and wiring rated for the voltage and the combined current of all actuators. Never feed an arm through a microcontroller’s 5 V pin. Follow the controller diagram for signal reference and ground. Fuse the feed, and make sure power cannot flow back through a USB cable.\n\nFit an accessible hardware emergency stop that makes the mechanism safe without the computer. Removing torque can drop a raised arm, so add support or braking where gravity is a hazard."
    ],
    [
      "Set a budget before printing",
      "Budget $130 to $300 for a basic SO-101 leader and follower pair if you already have a computer and printer. The low end depends on local sourcing. Twelve motors at an assumed $12 each cost $144; another $80 for two adapters, power supplies, fasteners and plastic makes $224.\n\nPrice your exact list, with cables, clamps, cameras, taxes and delivery. Check a kit includes both arms."
    ],
    [
      "### How long should you set aside?",
      "Plan $100 to $250 for a simple companion robot or small mobile base, reusing compute you own. A mobile manipulator may cost more.\n\nAllow an evening for inventory and a test print, a weekend for assembly and wiring, and a session for calibration and recording. Add failed parts to the slicer’s time estimate. Training time depends on model, data and computer. Treat these as examples until you have quotes and a sliced plate."
    ],
    [
      "Step 1. Define a pickup you can repeat",
      "Use an easy-to-grasp foam block, a shallow tray and a flat surface. Tape an outline around the arm base and mark three start positions. A success lifts the block, releases it in the tray and returns without touching the rim. Count a miss even if someone nudges it in. The [prototype planning guide](/guides/prompt-to-hardware-prototype) turns the rest into parts and checks."
    ],
    [
      "### Step 2. Print the hardest joint first",
      "Print the link that takes a servo horn, the part that carries rotation from the motor shaft. Test it with the real fasteners: the horn seats flat, the center screw engages and the link clears nearby screw heads.\n\nA loose pocket adds play; a tight one can split. Follow the project’s print guidance, and use the [3D printing guide](/blog/3d-printing-for-beginners) to check dimensions."
    ],
    [
      "### Step 3. Assign one motor address at a time",
      "Label each motor with its joint and part number. With power off, connect one motor to the supported adapter. Power up, run the project’s setup procedure and confirm the software reads the address. Disconnect power before rewiring, then repeat.\n\nNew motors can share a factory address, so a full chain may move together or garble replies. Keep leader and follower records separate."
    ],
    [
      "### Step 4. Calibrate with the links supported",
      "Follow the reference sequence for the neutral pose and horns. Support the links and follow the calibration tool’s torque instructions. Move each joint only within its range, watching cables and hard stops. Save offsets under the right robot identifier.\n\nSet conservative speed, position and hardware current or torque limits where supported. With everyone clear, try a small move near center. If a joint turns the wrong way, stop and check the mapping before enabling the whole arm."
    ],
    [
      "### Step 5. Prove the stop and teleoperation controls",
      "Clamp both bases and keep hands out of the follower’s reach. With the follower supported, test the emergency stop and confirm power returns only after a deliberate restart. Test a lost command stream the same way.\n\nThen move the leader slowly through a small arc. This is teleoperation: you steer the robot remotely, here through the second arm. A jump after reversing can mean a loose horn or slipping clamp."
    ],
    [
      "### Step 6. Record demonstrations you can inspect",
      "Use the LeRobot recording workflow for your installed version. Name cameras consistently and confirm each stream shows the right view. Record one pickup and check the frames, joint positions, actions and timestamps before recording more.\n\nIf the video shows the gripper closed well before the command, fix synchronization. Keep unedited failures and label which episodes go in training. A cable snag should never become a training example."
    ],
    [
      "### Step 7. Train and compare against a simple baseline",
      "Start with a supported imitation learning policy and its dataset format. Imitation learning learns which action tends to follow an observation from demonstrations. Hold back whole runs for evaluation so one pickup never lands on both sides of the split.\n\nSave the config, camera order, joint units and normalization with the model. Compare it with a fixed sequence, with the block moved. Low training error does not prove the block lands in the tray."
    ],
    [
      "### Step 8. Run the policy with motion disabled first",
      "Feed recorded observations to the policy and check the proposed joint targets for units, direction, rate of change and limits. Then try live images with motors disconnected. Reject stale frames, missing observations and out-of-range commands.\n\nFor the first powered run, clear the workspace, use low speed and a soft object, and keep an operator at the stop. End on unexpected motion. In closed loop, small errors can grow over steps."
    ],
    [
      "### Why a simulation can look perfect",
      "A simulated joint reverses instantly; a printed arm has backlash, the free play between mating parts. A simulated camera never blurs. This is the sim-to-real gap.\n\nMeasure how far the gripper shifts approaching one target from opposite sides. Add realistic delay and play to the simulation, and vary lighting and friction. Fix a slipping joint mechanically before asking a policy to make up for it."
    ],
    [
      "A glossary for your first run log",
      "An observation is what the robot knows at one moment. An action is the command the policy proposes. A trajectory is a sequence of states over time. An episode is one attempt from reset to finish. An encoder reports shaft position. An end effector is the tool on the arm.\n\nLog each run’s start position, outcome and reason for stopping. The [physical AI lessons](/physical-ai/learn) have more exercises."
    ],
    ["Agents that operate devices", "Physical AI is not only robots. The [ESP32 iPhone Agent guide](/guides/esp32-iphone-agent) shows an ESP32-S3 board that lets a vision model see a mirrored iPhone screen and tap it through mouse and keyboard input."],
  ],

  "faq": [
    [
      "Do I need a GPU to build an arm?",
      "No. You can assemble, calibrate and teleoperate a supported arm without a training GPU. Check compute needs when you pick a policy and decide where to train it."
    ],
    [
      "Can I use a single arm with LeRobot?",
      "Yes, if your robot and control interface are supported. A second arm makes demonstrations intuitive, but another compatible input device may suit your task."
    ],
    [
      "How many demonstrations should I record?",
      "Start with a small batch and inspect the failures. Add examples for missing positions, then rerun the same evaluation. The right number depends on task variation and recording quality."
    ],
    [
      "Why does the gripper miss in the same direction?",
      "Check whether the base or camera moved. Compare the neutral pose with the saved calibration and make sure the horn has not slipped before you change the model."
    ],
    [
      "Can a software stop replace the emergency switch?",
      "No. A frozen computer or broken connection can stop a software command from arriving. Use an independent hardware stop suited to the mechanism, and check what happens to raised loads."
    ],
    [
      "Should I start with a wrist camera?",
      "No. A fixed camera is easier to mount and calibrate. Add a wrist view when the arm hides key details or the target covers too few pixels."
    ],
    [
      "When should I add wheels to an arm?",
      "Once you can repeat the pickup from a fixed base. Then test parking accuracy on its own and measure how much position error the grasp tolerates."
    ]
  ],
  "sources": [
    [
      "The Robot Studio · SO-ARM100 and SO-101 hardware",
      "https://github.com/TheRobotStudio/SO-ARM100"
    ],
    [
      "Hugging Face · LeRobot SO-101 setup",
      "https://huggingface.co/docs/lerobot/so101"
    ],
    [
      "Hugging Face · LeKiwi",
      "https://huggingface.co/docs/lerobot/lekiwi"
    ],
    [
      "Hugging Face · LeRobot software",
      "https://github.com/huggingface/lerobot"
    ],
    [
      "Pollen Robotics · Microduck",
      "https://github.com/pollen-robotics/microduck"
    ],
    [
      "StackChan project files",
      "https://github.com/stack-chan/stack-chan"
    ],
    [
      "Petoi · OpenCat",
      "https://github.com/PetoiCamp/OpenCat"
    ],
    [
      "ROBOTIS · Dynamixel control table example",
      "https://emanual.robotis.com/docs/en/dxl/x/xl430-w250/"
    ],
    [
      "Raspberry Pi · Camera software",
      "https://www.raspberrypi.com/documentation/computers/camera_software.html"
    ],
    [
      "NVIDIA · Jetson documentation",
      "https://docs.nvidia.com/jetson/"
    ],
    [
      "ArduPilot · Simulation",
      "https://ardupilot.org/dev/docs/sitl-simulator-software-in-the-loop.html"
    ],
    [
      "PX4 · Simulation",
      "https://docs.px4.io/main/en/simulation/"
    ]
  ]
};
