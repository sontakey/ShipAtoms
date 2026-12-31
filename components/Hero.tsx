import Construction from "./Construction";
import { ActionLink } from "./ShellKit";
import "./hero.css";

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="home-heading">
      <div className="wrap">
        <div className="lead">
          <h1 id="home-heading">
            From bits{" "}
            <span>
              to <em>atoms.</em>
            </span>
          </h1>
          <p>
            Explore open hardware, design tools and fab services for your next
            build.
          </p>
          <ActionLink primary href="/directory" className="hero-explore">
            Explore projects
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M2 10h15m-6.5-6.5L17 10l-6.5 6.5" />
            </svg>
          </ActionLink>
        </div>
      </div>
      <Construction />
    </section>
  );
}
