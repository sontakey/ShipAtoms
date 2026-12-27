import { products } from "@/lib/bench";
import type { Platform } from "@/lib/platforms";
import { Scene } from "./Scene";

export function PlatformArt({
  platform,
  index,
  eager = false,
}: {
  platform: Platform;
  index: number;
  eager?: boolean;
}) {
  const board = products.find(
    (p) =>
      p.brand.toLowerCase() === platform.name.toLowerCase() &&
      p.image.transparent,
  );
  return (
    <Scene
      variant="frame"
      art={index % 2 ? "devices-alt" : "devices"}
      eager={eager}
    >
      {board && (
        <img
          src={board.image.path}
          alt={board.image.alt}
          width={board.image.width}
          height={board.image.height}
          loading={eager ? "eager" : "lazy"}
        />
      )}
    </Scene>
  );
}
