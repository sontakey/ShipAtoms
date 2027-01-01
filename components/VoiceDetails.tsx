import { SectionNav } from "@/components/PageKit";
import { deviceName } from "@/lib/voiceFilters";
import { voiceBySlug, voicePath } from "@/lib/voice";
import { Panel } from "./LibraryKit";
export function VoiceDetails({ slug }: { slug: string }) {
  const v = voiceBySlug.get(slug);
  if (!v) return null;
  const repository = slug === "mohoel--home-assistant-voice-display"
    ? "Lumi-Family/lumi-voice"
    : v.repo;
  const root = "https://github.com/" + repository + "/blob/" + v.revision + "/";
  const peers = [...voiceBySlug.values()].filter((x) => x !== v);
  const rank = (x: (typeof peers)[number]) =>
    Number(x.processing === v.processing) +
    Number(x.group === v.group) +
    3 * Number(x.devices.some((d) => v.devices.includes(d)));
  return (
    <Panel title="Where the voice goes">
      <p>
        <strong>{v.processing}</strong> · {v.explanation}
      </p>
      <p>
        {v.devices.map(deviceName).join(", ")} · {v.license}
        {v.archived ? " · Archived" : ""}
      </p>
      <SectionNav label="Related resources">
        <a href={voicePath}>Compare AI voice assistants</a>
        {slug === "raullenchai--esp32-thinks" && (
          <a href="/projects/meta--muse-gadget-sdk">
            Explore Meta’s Muse Gadget SDK
          </a>
        )}
        {slug === "meta--muse-gadget-sdk" && (
          <a href="/projects/raullenchai--esp32-thinks">Try esp32-thinks</a>
        )}
        {repository !== v.repo && (
          <a href={"https://github.com/" + repository}>Current Lumi Voice repository</a>
        )}
        {slug === "alexpg05--stm32f411-keyword-spotting" && (
          <a href="https://github.com/alexpg05/tinykw/tree/main/examples/stm32f4">Current STM32F4 example</a>
        )}
        <a href={root + v.readme}>Reviewed README</a>
        {v.licenseFile && <a href={root + v.licenseFile}>License terms</a>}
        {v.devices.map(deviceName).map((d) => (
          <a key={d} href={voicePath + "?device=" + encodeURIComponent(d)}>
            {d} builds
          </a>
        ))}
        {peers
          .sort((a, b) => rank(b) - rank(a))
          .slice(0, 2)
          .map((x) => (
            <a key={x.slug} href={x.href}>
              Compare {x.name}
            </a>
          ))}
        <a href="/collections/stackchan">StackChan robots</a>
      </SectionNav>
    </Panel>
  );
}
