export default `Agent-native hardware gives an AI agent a narrow set of actions and a way to check what physically happened. Each action needs a permission level, a fresh observation, a local override and a rule for losing contact. When the evidence runs out, the device should report an unknown outcome.

! [Home Assistant’s Model Context Protocol integration](@hamcp) documents two built-in tool sets. Device control can reach the devices and readings you choose to share. The administrator-only Home Assistant set has much broader access.
! [ESPHome’s native API](@api) can restart a device if no client connects and authenticates. The default wait is 15 minutes. Include a restart in your offline tests.
! In [Home Assistant’s state object](@hastate), last_changed and last_reported describe different events. Neither field by itself tells you when a physical sensor last took a sample.

## observation | What did the mailbox actually see?

Imagine asking a mailbox switch, “Did the package arrive?” A good answer might be “The door opened at 11:06 and closed four seconds later. I can’t tell what went in.”

[Greg Isenberg’s essay](@greg) imagines devices that give agents a view of the physical world. What can the agent truthfully say? How old can the evidence be? Who else gets to know when someone opens the door?

Imagine a workshop with a row of drawers. A switch reports whether each drawer is closed. A lamp beside the handle helps visitors find it. An e-paper panel lists the contents. None of them counts screws.

For a bench version, identify the pins on your exact board using its drawing, such as [Espressif’s ESP32-DevKitC V4 guide](@esp). The [ESP32 beginner project](/blog/esp32-projects-for-beginners) walks through reading a switch. The [e-paper weather display project](@weather) is a useful reference for fitting several readings on a small panel. For the workshop, reserve a line for when somebody last counted the stock.

## permissions | Four levels of permission for a physical device

Choose a permission level by asking what could happen if the agent gets it wrong. Here’s a proposed policy for the workshop.

| Level | Example | Authority and feedback |
| 0 · Observe | Read a drawer contact | Allow named readers, return sample age and respect a local privacy switch |
| 1 · Indicate | Light a drawer for ten seconds | Limit the pulse on the device, check the light and provide a cancel button |
| 2 · Change shared state | Replace a public inventory label | Require a person to approve the exact text, inspect the display and allow local correction |
| 3 · Affect safety or access | Unlock a storage area | Keep autonomous operation disabled and use a separately engineered access system |

A lamp that helps someone find washers belongs at level 1. Put a “safe to enter” sign beside that same lamp and a wrong answer could injure someone. That belongs at level 3.

Even read-only access can reveal more than you intended. A week of drawer openings can reveal when a room is occupied. Give the parts finder the current reading if that is all it needs. Keep history and administrator access out of its account.

## contract | How should a device describe one action?

Let the controller set the brightness and time limit. Give the agent a way to flash the lamp without letting it control every wire on the board.

| Contract field | Hypothetical drawer lamp |
| Action | Identify drawer B7 for up to ten seconds |
| Preconditions | Local control enabled, indicator idle, sensor healthy |
| Request identity | A unique request ID and a deadline the controller can evaluate |
| Observation | Light at B7 rose above the local baseline after the request |
| Override | Pressing cancel turns the lamp off and blocks remote relighting until reset locally |
| Offline behavior | Finish the local timer, switch off, discard expired requests |
| Return value | Confirmed, declined, cancelled or unknown, with the observation time |

A receipt tells you the controller heard the request. A voltage reading tells you it switched on the output. The lamp could still be broken. To claim that light reached the front of B7, put a light sensor where it can see the indicator. Shield it from the next drawer and test it in daylight. Check the off state before the pulse and again afterward. That catches a sensor that always reports light.

If the extra sensor costs more than the benefit, keep the cheaper product and change the answer. “I sent a request to flash B7. Look for the blue handle” is honest and useful. Make the drawer number readable without electricity. A person standing in front of the cabinet should be able to finish the job alone.

## time | Which timestamp should the agent trust?

Suppose a controller reconnects at 12:20 and repeats a reading from noon. At 12:21 the message is a minute old, but the reading is 21 minutes old. Keep both times.

[Home Assistant documents](@hastate) that last_changed tracks changes to the state value, while last_reported updates when the integration writes state again. A closed drawer can remain closed for weeks. Its old change time tells you little about whether the controller is still checking it. A recent report may contain cached data. Ask the device for a periodic observation or give it a way to take a fresh sample on request.

[ESPHome’s binary sensor filters](@binary) include a timeout that can invalidate a state after silence. Pair it with a reporting schedule. A sensor that only talks when the door moves could time out every quiet afternoon. If the device loses its clock on reboot, start a new session and withhold time-sensitive actions until it can judge the deadline again.

## local | Where does the voice command run?

For a handful of spoken commands like “show me the washers,” consider [Espressif’s ESP-SR](@espsr) command recognition. [ESP-Claw](@espclaw) can run an agent on supported boards and call a language model through a network service. Check where that request goes before describing the device as offline.

For open-ended speech, [Home Assistant’s local voice guide](@localvoice) describes using [Whisper](@whisper) to turn speech into text. Its [Ollama integration](@ollama) can send that text to a model running on a computer in the workshop. If the room computer goes to sleep, the person at the drawer still needs the cancel button.

## access | What does connecting an agent expose?

Model Context Protocol (MCP) lets an agent discover and call tools. The [MCP specification](@mcp) recommends giving people a way to decline a call. Check the [Home Assistant tool sets](@hamcp) available to the agent. Administrator tools can read history and perform actions beyond ordinary device control.

Use a separate account without administrator access. Inspect its tools. If it can do more than flash the lamp, narrow its permissions or keep it read-only. Run the timer and cancel button on the drawer controller so they work if the connection drops.

The [KiCad MCP comparison](/blog/kicad-mcp) asks a related question about permission to edit a board. In [a hardware design review](/blog/ai-agents-for-hardware-design), a person can stop a file before release. On a working device the output may already have changed by the time anyone reads the transcript.

## outage | Rehearse the lost reply

Try this on a low-voltage indicator at the bench. Disconnect the network after the lamp turns on and before the client receives confirmation. The local timer should expire on its own. The client should show an unknown result. Retry the same request ID after reconnecting. It should retrieve the previous outcome if known, without starting another pulse.

Press cancel while the link is down. Reboot the controller, reconnect and check that an old queued request cannot undo the override. If the controller lost its request history, reject requests from the earlier session. Test the [room project’s Wi-Fi failure cases](/blog/esp32-home-assistant-projects#outage) as well, including the actual reboot settings in the firmware you ship.

Follow the cancel button from Bits → Atoms. Save the wiring diagram and firmware together. At the design for manufacturing gate, check the case drawing against the button height. Then try to press cancel on the finished cabinet. The [board design comparison](/blog/ai-pcb-design-tools#assembly) shows why the assembled view matters. For [the team supporting the device](/blog/ai-hardware-startup-after-cheap-design), record the result against that exact case and firmware revision.

## faq | Frequently asked questions

? Does agent-native hardware need a model on the device? | No. A small controller can enforce permissions, time limits and local controls while an agent elsewhere interprets the request.
? Is a successful tool call proof that an action happened? | It proves only what the tool actually checked. Ask for a fresh physical observation tied to the request or report the outcome as unconfirmed.
? What should a device do when Wi-Fi fails? | Define it for each action. Keep local controls available, expire temporary commands locally and prevent stale requests from running on reconnect. Safety-critical equipment needs its own engineering review.
? What is a good first project? | Start with a read-only contact on a drawer. Make the agent distinguish an open drawer, a closed drawer and a sensor it hasn’t heard from.`
