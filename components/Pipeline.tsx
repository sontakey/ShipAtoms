import Viewer from "./Viewer";
export default function Pipeline({ steps }: { steps: string[][] }) {
  return (
    <section id="pipeline" data-lesson="automatic" className="shelf">
      <div className="assemblyIntro">
        <a className="eyebrow" href="/glossary/bits-to-atoms">
          From bits to atoms
        </a>
        <h2>How a device takes shape</h2>
      </div>
      <div className="assemblyStage">
        <Viewer pipeline />
        <div className="assemblyBeat" aria-hidden="true">
          {steps.map(([name], i) => (
            <span key={name}>
              0{i + 1} / {name}
            </span>
          ))}
        </div>
      </div>
      <ol className="assemblySteps">
        {steps.map(([name, detail], i) => (
          <li key={name}>
            <span aria-hidden="true" className="assemblyStill" data-image={i} />
            <div>
              <h3>
                <span>0{i + 1}</span>
                {name}
              </h3>
              <p>{detail}</p>
              {i === 1 && (
                <a href="/glossary/dfm-dfa">Explore manufacturing checks →</a>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
