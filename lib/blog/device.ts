export default `Agent-native hardware gives an AI agent a few narrow actions and a way to check what physically happened. Each action needs a permission level, a fresh observation, a local override and an offline rule. Without evidence, the outcome is unknown.

! [Home Assistant’s Model Context Protocol integration](@hamcp) has two built-in tool sets. Device control reaches only what you share. The admin-only set reaches far more.
! [ESPHome’s native API](@api) can restart a device if no client authenticates within 15 minutes by default. Test that restart offline.
! In [Home Assistant’s state object](@hastate), last_changed and last_reported mean different things. Neither says when the sensor last took a sample.

## observation | What did the mailbox actually see?

Ask a mailbox switch “Did the package arrive?” A good answer is “The door opened at 11:06 and closed four seconds later. I can’t tell what went in.”

[Greg Isenberg’s essay](@greg) imagines devices that let agents see the physical world. Our example is workshop drawers with a closed switch, a handle lamp and an e-paper label. None of them counts screws.

Check pins in your board’s guide, such as [Espressif’s ESP32-DevKitC V4](@esp). See the [ESP32 beginner project](/blog/esp32-projects-for-beginners) for the switch and the [e-paper weather display project](@weather) for the panel.

## permissions | Four levels of permission for a physical device

Set the level by what a wrong action could cause. A proposed workshop policy:

| Level | Example | Authority and feedback |
| 0 · Observe | Read a drawer contact | Named readers only, return sample age, honor a local privacy switch |
| 1 · Indicate | Light a drawer for ten seconds | Device limits the pulse, checks the light, has a cancel button |
| 2 · Change shared state | Replace a public inventory label | A person approves the exact text, checks the display and can correct it locally |
| 3 · Affect safety or access | Unlock a storage area | No autonomous operation. Use a separately engineered access system |

A lamp for finding washers is level 1. A “safe to enter” sign beside it is level 3, because a wrong answer could hurt someone.

Read-only access still leaks, since drawer openings show when the room is occupied. Share current readings only, with no history.

## contract | How should a device describe one action?

The controller owns brightness and the time limit. The agent only gets “flash the lamp.”

| Contract field | Hypothetical drawer lamp |
| Action | Identify drawer B7 for up to ten seconds |
| Preconditions | Local control enabled, indicator idle, sensor healthy |
| Request identity | Unique request ID and a deadline the controller can check |
| Observation | Light at B7 rose above the local baseline after the request |
| Override | Cancel turns the lamp off and blocks remote relighting until reset locally |
| Offline behavior | Finish the local timer, switch off, discard expired requests |
| Return value | Confirmed, declined, cancelled or unknown, with the observation time |

A receipt or a voltage reading doesn’t prove the lamp lit. For that, aim a shielded light sensor at B7 and read it before and after the pulse, in daylight too.

Or say less: “I sent a request to flash B7. Look for the blue handle.” Print the drawer number too.

## time | Which timestamp should the agent trust?

A controller reconnects at 12:20 and resends a reading from noon. At 12:21 the message is a minute old, but the reading is 21 minutes old. Keep both times.

[Home Assistant documents](@hastate) that last_changed tracks value changes, while last_reported updates on every state write, even cached. Have the device sample on a schedule or on request.

[ESPHome’s binary sensor filters](@binary) can invalidate a state after silence. Pair that with a reporting schedule, and hold time-sensitive actions if the clock resets.

## local | Where does the voice command run?

For fixed commands like “show me the washers,” try [Espressif’s ESP-SR](@espsr). [ESP-Claw](@espclaw) runs an agent on the board but calls a language model over the network, so it isn’t offline.

For open speech, [Home Assistant’s local voice guide](@localvoice) uses [Whisper](@whisper), and its [Ollama integration](@ollama) sends text to a model on a local computer. The cancel button must work if that computer sleeps.

## access | What does connecting an agent expose?

Model Context Protocol (MCP) lets an agent find and call tools, and the [MCP specification](@mcp) recommends letting people decline a call. Check which [Home Assistant tool sets](@hamcp) the agent gets.

Give the agent a non-admin account. If it can do more than flash the lamp, narrow it. Keep the timer and cancel button on the controller.

In the [KiCad MCP comparison](/blog/kicad-mcp) or [a hardware design review](/blog/ai-agents-for-hardware-design), a person can stop a file. A live device acts first.

## outage | Rehearse the lost reply

On a low-voltage indicator, cut the network after the lamp lights but before confirmation. The timer should expire and the client show unknown. Retrying the same request ID should return the outcome without a second pulse.

Press cancel offline, reboot and reconnect. No queued or old-session request should undo it. Test the [room project’s Wi-Fi failure cases](/blog/esp32-home-assistant-projects#outage) with your shipping reboot settings.

Follow the cancel button from Bits → Atoms: check it against the case drawing at the design for manufacturing gate and [in assembly](/blog/ai-pcb-design-tools#assembly). For [the team supporting the device](/blog/ai-hardware-startup-after-cheap-design), log the result per firmware revision.

## faq | Frequently asked questions

? Does agent-native hardware need a model on the device? | No. A small controller can enforce permissions, time limits and local controls while an agent elsewhere interprets the request.
? Is a successful tool call proof that an action happened? | Only of what the tool checked. Ask for a fresh physical observation tied to the request, or report the outcome as unconfirmed.
? What should a device do when Wi-Fi fails? | Keep local controls working, expire temporary commands locally and block stale requests on reconnect. Safety-critical equipment needs its own engineering review.
? What is a good first project? | A read-only contact on a drawer. The agent should tell apart an open drawer, a closed drawer and a sensor it hasn’t heard from.`
