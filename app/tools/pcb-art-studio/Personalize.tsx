"use client";
import { ChoiceStrip } from "@/components/ShellKit";
import { PcbIcon } from "@/components/PcbIcon";
import { geometry, type Design } from "@/lib/pcb-art-studio/design";
import {
  enabled,
  slotInk,
  slotsFor,
  templateFor,
  type Slot,
} from "@/lib/pcb-art-studio/templates";
import type { PlacementReview } from "@/lib/pcb-art-studio/dfm";
import { cleanText } from "@/lib/pcb-art-studio/share";
import type { Change } from "./Inspector";

type Props = {
  d: Design;
  change: Change;
  commit: () => void;
  rear: boolean;
  face: (rear: boolean) => void;
  review?: PlacementReview;
};

// The browser can focus a partially visible field. Keep the complete input
// inside the sheet, without scrolling the page or moving the preview.
function revealField(input: HTMLInputElement) {
  const scroller = input.closest<HTMLElement>(".pcbScroll");
  if (!scroller) return;
  const rect = input.getBoundingClientRect();
  const area = scroller.getBoundingClientRect();
  const delta =
    rect.bottom > area.bottom - 12
      ? rect.bottom - area.bottom + 12
      : rect.top < area.top + 12
        ? rect.top - area.top - 12
        : 0;
  if (delta) scroller.scrollTop += delta;
}

function Lettering({
  s,
  d,
  change,
  commit,
}: Pick<Props, "d" | "change" | "commit"> & { s: Slot }) {
  const text = d.inscriptions[s.id] ?? "";
  const metal = d.finish === "ENIG Gold" ? "ENIG gold" : "HASL silver";
  const ink = d.mask === "White" ? "Black ink" : "White ink";
  const placeholder =
    s.example ||
    (s.id === "back_edition_no"
      ? "07 / 100"
      : s.id === "maker"
        ? "Your initials"
        : "Name, date or message");
  return (
    <div className="pcbSlot">
      <label className="pcbField">
        <span>
          {s.label}
          <small aria-hidden="true">
            {text.length} / {s.max_chars}
          </small>
        </span>
        <input
          type="text"
          aria-label={s.label}
          autoComplete="off"
          value={text}
          maxLength={s.max_chars}
          placeholder={placeholder}
          onFocus={(event) => revealField(event.currentTarget)}
          onChange={(event) => {
            const value = cleanText(event.currentTarget.value);
            const inscriptions = { ...d.inscriptions };
            if (value) inscriptions[s.id] = value;
            else delete inscriptions[s.id];
            change({ inscriptions }, "type-" + s.id);
          }}
          onBlur={commit}
        />
      </label>
      {s.fixed_ink ? (
        <small>{ink} · Copper stays outside the center.</small>
      ) : (
        <ChoiceStrip
          label={s.label + " material"}
          items={[metal, ink]}
          value={slotInk(d, s) === "gold" ? 0 : 1}
          onChange={(i) => {
            const inks = { ...d.inks };
            const color = i === 0 ? "gold" : "ink";
            if (color === s.ink) delete inks[s.id];
            else inks[s.id] = color;
            change({ inks });
          }}
        />
      )}
    </div>
  );
}

export function Personalize(props: Props) {
  const { d, change, rear, face, review } = props;
  const template = templateFor(d);
  const { w, h } = geometry(d);
  const slots = slotsFor(d, w, h).filter(
    (s) => s.side === (rear ? "back" : "front"),
  );
  const elements = template?.elements.filter((e) => !!e.back === rear) ?? [];
  const issues = review?.issues ?? [];
  const failed = issues.find((c) => c.status === "failed");
  const primary = slots[0];
  return (
    <>
      <h2>{template ? "Personalize" : "Edit your art"}</h2>
      <ChoiceStrip
        label="Edit side"
        items={["Front", "Back side"]}
        value={rear ? 1 : 0}
        onChange={(i) => face(i === 1)}
      />
      {primary && (
        <>
          <Lettering s={primary} {...props} />
          {(review || template || Object.keys(d.inscriptions).length > 0) && (
            <div className="pcbLiveCheck" role="status" data-error={!!failed}>
              {review && (
                <PcbIcon name={failed ? "board" : "check"} size={15} />
              )}
              {!review
                ? "Checking layout..."
                : failed
                  ? failed.detail
                  : review.fab +
                    " · Layout checked" +
                    (issues.length ? " · " + issues.length + " notes" : "")}
            </div>
          )}
        </>
      )}
      {elements.length > 0 && (
        <>
          <h3>{rear ? "Back details" : "Elements"}</h3>
          <div
            className="pcbElements"
            role="group"
            aria-label="Artwork elements"
          >
            {elements.map((e) => {
              const active = enabled(d, e);
              return (
                <button
                  key={e.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    const toggles = { ...d.toggles };
                    if (active !== e.default) delete toggles[e.id];
                    else toggles[e.id] = !active;
                    change({ toggles });
                  }}
                >
                  {e.label}
                  <span>{active && <PcbIcon name="check" size={15} />}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
      {slots.length > 1 &&
        (rear ? (
          slots.slice(1).map((s) => <Lettering key={s.id} s={s} {...props} />)
        ) : (
          <details className="pcbExtraType">
            <summary>More lettering</summary>
            {slots.slice(1).map((s) => (
              <Lettering key={s.id} s={s} {...props} />
            ))}
          </details>
        ))}
      {template && !rear && (
        <p className="pcbNote">
          Text fits the space as you type. Clear a field to restore the
          original.
        </p>
      )}
      {rear && (
        <p className="pcbNote">
          The back reads left to right. Each copy in a batch gets the same
          number.
        </p>
      )}
      {primary && issues.length > 0 && (
        <details className="pcbExtraType">
          <summary>Layout notes · {review?.fab}</summary>
          {issues.map((i) => (
            <p key={i.id}>{i.detail}</p>
          ))}
        </details>
      )}
    </>
  );
}
