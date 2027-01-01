import type { Resource } from "../../resources";

export const guide: Resource = {
  "section": "guides",
  "slug": "physical-ai-and-open-robotics",
  "title": "Open source robotics and physical AI hardware",
  "answer": "Physical AI connects perception, a learned decision and a physical action. A camera sees a block, a policy predicts how to move a gripper, and motors move the arm. The next picture shows what actually happened. Open source robotics lets you study and modify the designs or code behind that loop under the terms of each project. A desktop arm is a practical place to learn because you can clamp it down, keep the camera still and repeat the same pickup with a soft object.",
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
      "If you want to teach a machine to sort two shapes, start with an arm and a fixed tray. If you want it to look toward a sound, a small moving head gives you a clear result with fewer moving parts. If your question involves finding a doorway, start with a rover. Browse the [physical AI projects](/physical-ai) by the action you want to see. Write down how you will tell whether that action worked. It helps to have an answer before you choose a camera or a computer."
    ],
    [
      "What makes a robot use a learned policy?",
      "A program that always closes a gripper at the same coordinates can move a block placed in a jig. Move the block a few centimeters and the program may close on air. A learned policy is a model trained to choose actions from observations such as images and joint positions. It might predict the next set of joint targets or a short sequence of them. You can compare it with the fixed program by moving the block to several marked positions and counting successful deposits in a tray."
    ],
    [
      "SO-101, SO-ARM100 and the LeRobot ecosystem",
      "For an open source robot arm, start with the SO-ARM100 repository and read the section for the exact generation you plan to assemble. The SO-101 design updates the earlier SO-100 family. Printed links, motors and assembly details depend on the version. A leader is the arm you move by hand. A follower is the powered arm that copies it. Hugging Face’s LeRobot provides software for controlling supported robots, recording demonstrations, training policies and running evaluations. Keep the hardware instructions and software version together in your build notes."
    ],
    [
      "### When LeKiwi is worth the extra work",
      "LeKiwi puts an arm on a mobile base. That lets you reach a second work area, but it also changes the view and the location of every target relative to the arm. First park the base against a repeatable stop and practice the pickup. Next drive the base to the stop with the arm stowed. Only combine those tasks after each works on its own. A few degrees of parking error can move the gripper far enough sideways to miss a narrow bin."
    ],
    [
      "Microduck and StackChan make timing visible",
      "A companion robot can teach you a great deal before you train a model. Explore [Microduck](/microduck) and the [Microduck lessons](/lessons/microduck) to see how a small movement changes the character of a response. On a moving head, try showing a face, turning toward a button and then playing a sound. Change the order and compare the result. The [StackChan collection](/collections/stackchan) and [StackChan lessons](/lessons/stackchan) give you a way to study enclosure choices, screen placement and how to keep wires clear of the mechanism."
    ],
    [
      "Walking robots, rovers and aircraft",
      "OpenCat provides a route into small quadrupeds. A slight error in one joint’s neutral position changes where a foot meets the floor, which can tilt the whole body. A rover removes the balancing problem while you learn steering and obstacle detection. ArduPilot and PX4 provide flight control software with support for multiple vehicle types. Check each project’s supported controllers and vehicle documentation. Explore the [drone and rover collection](/collections/ai-drones-rovers) for hardware ideas. For aircraft, learn the simulator and the established failsafe procedures before considering any powered flight."
    ],
    [
      "What an open design actually gives you",
      "Check the license for the mechanical files, circuit board, firmware and trained model separately. Look for editable geometry if you need to move a mounting hole. A printable mesh alone makes that change harder. Confirm that the parts list names the motor voltage, gear ratio and connector type. Save a copy of the revision identifiers. If an assembly video shows a different horn or bracket from the drawing, resolve the difference before printing six copies. The cost of a revision mismatch often shows up as a second parts order."
    ],
    [
      "How a smart bus servo moves a joint",
      "A servo combines a motor, gears, position feedback and control electronics. With a smart bus servo, several motors share a communication line and each listens for its own numeric address. The controller can ask a joint where it is and send a new target. Feetech STS3215 variants appear in SO arm builds. Check the exact supply rating and ratio for each position. ROBOTIS Dynamixel is another family with detailed model specific control tables. Similar plugs do not guarantee matching voltage, wiring or protocol."
    ],
    [
      "### How much torque does the shoulder need?",
      "Torque measures the turning effect of a force. A 100 gram object held 20 cm horizontally from a joint adds about 0.1 × 9.81 × 0.2 = 0.196 newton meters. That calculation leaves out the gripper, links and other motors. Add each mass times gravity times its horizontal distance from the joint. Then consider acceleration and the time spent holding still. A stall torque figure describes a motor prevented from turning under specified conditions. It cannot tell you what the joint can hold continuously without overheating."
    ],
    [
      "### When brushless actuators make sense",
      "A brushless joint may combine a motor, encoder, reduction gear and driver that controls winding current. These systems can provide responsive torque control for dynamic machines, with extra work to configure feedback, current limits and fault handling. Some integrated units handle much of this internally. For a desktop pickup exercise, a supported smart servo usually makes the first build simpler. If you need a leg to absorb a landing, study the actuator’s impact limits, thermal data and mechanical transmission before choosing it from a peak torque figure."
    ],
    [
      "Choose the computer by timing the whole loop",
      "A Raspberry Pi 5 can handle camera capture, communication and general robot software for many small builds. A Jetson module is worth considering when your model benefits from NVIDIA’s GPU software. A Hailo accelerator can run compatible compiled networks alongside a host processor. Check operator support and conversion requirements with your exact model first. An ESP32-S3 can handle simple camera and control tasks within tighter memory limits. The [ESP32 beginner projects](/blog/esp32-projects-for-beginners) are a useful way to practice reading a switch and reporting its state independently of a larger computer."
    ],
    [
      "### Where inference time disappears",
      "Measure the time from exposure to the first motor response. A camera can queue old frames while a fast model waits for the next input. Image resizing, moving data between computers and sending servo commands also take time. If a target moves at 0.2 meters per second, a 150 millisecond delay lets it travel 30 mm. Compare that distance with your gripper opening. Use the [edge vision projects](/collections/edge-ai-vision) and [local computing examples](/collections/local-ai-devices) to compare where images are captured and where decisions are made."
    ],
    [
      "Give the camera a useful view",
      "Mount a fixed camera where you can see both the pickup area and the inside of the destination tray. Close the gripper over the block and inspect the image. If the fingers hide the object at the critical moment, try a second view from the wrist. A wrist camera travels with the tool and needs a cable that can move without pulling the joint. A small contact switch can tell you when the fingers meet an object. The [TinyML sensor collection](/collections/tinyml-sensors) offers examples of processing small signals close to the mechanism."
    ],
    [
      "Plan what happens when power fails",
      "Use a motor supply and distribution wiring rated for the voltage and simultaneous current demand of the actuators. Never feed an arm through a microcontroller’s 5 V pin. Follow the controller diagram for the signal reference and ground connections. Fuse the feed to protect the wiring and make sure power cannot return through a USB cable. Fit an accessible hardware emergency stop that puts the mechanism in a safe state independently of the computer. Removing torque can drop a raised arm, so provide support or suitable braking where gravity creates a hazard."
    ],
    [
      "Set a budget before printing",
      "For a basic SO-101 leader and follower pair, use $130 to $300 as a preliminary parts allowance if you already have a computer and access to a printer. The low end depends heavily on local sourcing. For example, twelve motors at an assumed $12 each cost $144 before two adapters, power supplies, fasteners and plastic. Allowing another $80 brings that example to $224. Price the exact list including cables, clamps, cameras, taxes and delivery. Verify that a kit listing includes both arms before comparing it with your total."
    ],
    [
      "### How long should you set aside?",
      "For a simple companion robot or small mobile base, start with a planning range of $100 to $250 using existing compute where possible. A mobile manipulator with a complete arm may exceed it. Reserve an evening for inventory and a test print, a weekend for mechanical assembly and wiring, and another session for calibration and recording. Use the slicer’s estimate for unattended machine time and add time for failed parts. Training time depends on the model, dataset and computer. Treat these figures as planning examples until you have quotes and a sliced build plate."
    ],
    [
      "Step 1. Define a pickup you can repeat",
      "Choose a foam block large enough to grasp easily, a shallow tray and a flat work surface. Tape an outline around the arm base and mark three starting positions for the block. Define a successful run as lifting the block, releasing it inside the tray and returning clear without touching the tray rim. Record a miss even if a person nudges the block into place. The [prototype planning guide](/guides/prompt-to-hardware-prototype) can help turn the rest of your idea into a list of parts and checks."
    ],
    [
      "### Step 2. Print the hardest joint first",
      "Choose the link that receives a servo horn, the part that transfers rotation from the motor shaft. Print just that link and try the real fasteners. Check that the horn seats flat, the center screw engages correctly and the moving link clears nearby screw heads. A loose pocket introduces play every time the movement reverses. A tight one can split when tightened. Follow the project’s print orientation and material guidance. The [3D printing guide](/blog/3d-printing-for-beginners) explains how to check dimensions before committing to a full set."
    ],
    [
      "### Step 3. Assign one motor address at a time",
      "Label each motor with its intended joint and record the part number. Connect one motor to the supported adapter with power off, then power up and follow the project’s setup procedure. Read back the address and confirm that the software can identify the motor. Disconnect power before changing the wiring. Repeat for the next joint. Two new motors may share a factory address, so connecting the entire chain at once can make them respond together or interfere with replies. Keep the leader and follower configuration records separate."
    ],
    [
      "### Step 4. Calibrate with the links supported",
      "Follow the reference assembly sequence for setting the neutral pose and fitting the horns. Support the links and follow the calibration tool’s instructions about torque. Move each joint only through its permitted range, watching for cable tension and hard stops. Save offsets under the correct robot identifier. Set conservative speed, position and hardware current or torque limits where supported. With everyone clear, test a small movement near the center of travel. If one joint turns the wrong way, stop and check the mapping before enabling the whole arm."
    ],
    [
      "### Step 5. Prove the stop and teleoperation controls",
      "Clamp both bases and keep hands out of the follower’s reach. Test the emergency stop with the follower supported near the bench and verify that restoring power requires a deliberate restart. Test the configured response to a lost command stream under similarly controlled conditions. Then move the leader slowly through a small arc. Teleoperation means a person directs the robot remotely, here through the second arm. Check that the follower tracks smoothly in both directions. A jump after reversing direction can reveal a loose horn or a slipping clamp."
    ],
    [
      "### Step 6. Record demonstrations you can inspect",
      "Use the LeRobot recording workflow for your installed version. Give cameras stable names and confirm that each video stream corresponds to the intended view. Record one complete pickup and inspect the saved frames, joint positions, actions and timestamps before collecting more. Watch the instant the fingers close. If the video shows a closed gripper well before the command, investigate synchronization. Keep an unedited record of failures and label which episodes belong in the training set. A cable snag should never become an example of the motion you want."
    ],
    [
      "### Step 7. Train and compare against a simple baseline",
      "Start with a supported imitation learning policy and its documented dataset format. Imitation learning uses demonstrations to learn which action tends to follow a given observation. Hold back complete runs for evaluation so neighboring frames from one pickup cannot appear on both sides of the split. Save the training configuration, camera order, joint units and normalization settings with the model. Compare its behavior with a fixed sequence at the original position and with the block moved. A lower training error alone cannot tell you whether the object lands in the tray."
    ],
    [
      "### Step 8. Run the policy with motion disabled first",
      "Feed recorded observations into the policy and inspect the proposed joint targets. Check units, direction, rate of change and limits. Then try live images with motor commands disconnected. Reject stale frames, missing observations and commands outside the permitted range. For the first powered run, clear the workspace, use low speed and a soft object, and have an operator ready at the stop. End the trial on unexpected motion. In closed loop operation each new observation depends on the last movement, so even a small error can grow over several steps."
    ],
    [
      "### Why a simulation can look perfect",
      "A simulated joint may change direction instantly while a printed arm has backlash, the free movement between mating parts. A simulated camera may deliver a perfectly timed image while the real one blurs. Measure how far the gripper shifts when approaching the same target from opposite directions. Add realistic delay and play to the simulation, then vary lighting and friction within plausible limits. This difference between simulated and physical behavior is called the sim-to-real gap. Fix a slipping joint mechanically before asking a policy to compensate for it."
    ],
    [
      "A glossary for your first run log",
      "An observation is the information available at a particular moment. An action is the command the policy proposes. A trajectory is the sequence of states or movements through time. An episode is one attempt from reset to finish. An encoder reports shaft position. An end effector is the tool at the end of an arm. Use these terms in a short run log alongside the starting position, outcome and reason for stopping. The [physical AI lessons](/physical-ai/learn) provide further exercises once you can reproduce a run."
    ],
    ["Agents that operate devices", "Physical AI is not only robots. The [ESP32 iPhone Agent guide](/guides/esp32-iphone-agent) shows an ESP32-S3 board that lets a vision model see a mirrored iPhone screen and tap it through mouse and keyboard input."],
  ],

  "faq": [
    [
      "Do I need a GPU to build an arm?",
      "You can assemble, calibrate and teleoperate a supported arm without a dedicated training GPU. Check compute requirements when you select a policy and decide where to train it."
    ],
    [
      "Can I use a single arm with LeRobot?",
      "Yes, if your chosen robot and control interface are supported. A second arm makes demonstrations intuitive, but another compatible input device may suit your task."
    ],
    [
      "How many demonstrations should I record?",
      "Start with a small batch and inspect the failures. Add examples for positions or approaches that are missing, then repeat the same evaluation. The useful number depends on task variation and recording quality."
    ],
    [
      "Why does the gripper miss in the same direction?",
      "Check whether the base or camera shifted. Compare the neutral pose with the saved calibration and verify that the horn has not slipped before changing the model."
    ],
    [
      "Can a software stop replace the emergency switch?",
      "A frozen computer or broken connection can prevent a software command from arriving. Use an independent hardware stop appropriate to the mechanism and verify what happens to suspended loads."
    ],
    [
      "Should I start with a wrist camera?",
      "A fixed camera is easier to mount and calibrate. Add a wrist view when the arm hides important details or the target occupies too few pixels in the wider image."
    ],
    [
      "When should I add wheels to an arm?",
      "Wait until you can reproduce the pickup from a fixed base. Then test parking accuracy separately and measure how much position error the grasp can tolerate."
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
