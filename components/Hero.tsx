import { Scene } from "./Scene";
import Viewer from "./Construction";
export function Badge() {
  return (
    <span aria-hidden className="bead">
      {[0, 60, 120].map((a) => (
        <i style={{ transform: "rotateY(" + a + "deg)" }} key={a} />
      ))}
    </span>
  );
}
export default function Hero() {
  return (
    <section className="hero">
      <Scene eager variant="backdrop" art="featured-hero" />
      <div className="wrap">
        <div className="lead">
          <div className="eyebrow">
            <Badge /> The hardware index
          </div>
          <h1>
            From bits to <em>atoms.</em>
          </h1>
          <p>
            Explore open hardware, design tools and fab services for your next
            build.
          </p>
        </div>
        <Viewer />
      </div>
    </section>
  );
}
