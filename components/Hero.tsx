import Construction from "./Construction";
import { ActionLink } from "./ShellKit";
import "./hero.css";

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="home-heading">
      <div className="wrap">
        <div className="lead">
          <div className="eyebrow">
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              aria-hidden="true"
            >
              {[0, 60, 120].map((a) => (
                <ellipse
                  key={a}
                  cx="12"
                  cy="12"
                  rx="4.7"
                  ry="11"
                  transform={`rotate(${a} 12 12)`}
                />
              ))}
              <circle cx="12" cy="12" r="1.6" fill="currentColor" />
            </svg>
            The hardware index
          </div>
          <h1 id="home-heading">
            From bits
            <br />
            to <em>atoms.</em>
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
