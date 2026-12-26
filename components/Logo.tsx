// Aspect ratios from the vendor SVG viewBoxes. CSS still sets the visible size.
const boxes: Record<string, [number, number]> = {
  altium: [220, 50],
  "altium-monkey": [330, 315],
  atopile: [414, 98],
  heypcb: [48368, 10050],
  jlcpcb: [159, 35],
  lcsc: [204, 60],
  mouser: [636, 157],
  pcbway: [705, 205],
  prusa: [6987, 1632],
  seeed: [1338, 151],
  zoo: [245, 84],
};
export function Logo({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const [width, height] = boxes[name] ?? [24, 24];
  return (
    <img
      className={className}
      width={width}
      height={height}
      loading="lazy"
      src={"/logos/" + name + ".svg"}
      alt=""
    />
  );
}
