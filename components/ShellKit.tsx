import { isOwnerLogo } from "@/lib/cardMedia";
import { thumbnailProps } from "@/lib/thumbnails";
import type { ComponentProps } from "react";

type Tone = { primary?: boolean };
function buttonStyle(primary?: boolean, extra = "") {
  return ["btn", primary && "primary", extra].filter(Boolean).join(" ");
}
export function ActionLink({
  primary,
  className,
  ...props
}: Tone & ComponentProps<"a">) {
  return <a className={buttonStyle(primary, className)} {...props} />;
}
export function ActionButton({
  primary,
  className,
  ...props
}: Tone & ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={buttonStyle(primary, className)}
      {...props}
    />
  );
}

// A thumbnail supplements the adjacent link text. Never infer a board from a chip.
export function HardwareThumb({ src, wide }: { src?: string; wide?: boolean }) {
  return src ? (
    <img
      className="hardware-thumb"
      width={wide ? 76 : 52}
      height={wide ? 52 : 38}
      loading="lazy"
      src={src}
      {...thumbnailProps(src, wide ? "76px" : "52px")}
      alt=""
    />
  ) : null;
}

export function ChoiceStrip({
  items,
  value,
  onChange,
  label,
}: {
  items: string[];
  value: number;
  onChange: (index: number) => void;
  label: string;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {items.map((item, i) => (
        <button
          type="button"
          key={item}
          aria-pressed={i === value}
          onClick={() => onChange(i)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

export function ResourcePhoto({
  src,
  eager,
  square,
}: {
  src?: string;
  eager?: boolean;
  square?: boolean;
}) {
  return src ? (
    <img
      className="resource-photo"
      data-logo={isOwnerLogo(src) || undefined}
      src={src}
      {...thumbnailProps(src, square ? "120px" : "320px")}
      width={square ? 120 : 320}
      height={square ? 120 : 160}
      loading={eager ? "eager" : "lazy"}
      alt=""
    />
  ) : null;
}
