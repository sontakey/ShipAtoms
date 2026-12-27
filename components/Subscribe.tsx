import { Scene } from "./Scene";
import { ready, local } from "@/lib/newsletter/transport.mjs";
import { Arrow } from "./Arrow";
import Signup, { Prompts } from "./Signup";
export default function Subscribe({
  source,
  closing = false,
  sharedScene = false,
  topic = "hardware",
}: {
  source: string;
  closing?: boolean;
  sharedScene?: boolean;
  topic?: string;
}) {
  const legacy =
    !process.env.NEWSLETTER_MODE &&
    process.env.SUBSCRIBE_WEBHOOK_URL?.startsWith("https://");
  if (!ready && !legacy)
    return (
      <aside className="subscribe">
        <Scene variant="capture" art="newsletter" />
        <div>
          <small>SHIPATOMS / UPDATES</small>
          {source === "hero" ? (
            <h1>Field Notes</h1>
          ) : (
            <h3>Follow {topic} updates</h3>
          )}
          <p>Email signups aren’t open yet.</p>
        </div>
        <a className="btn" href="/guides">
          Read the guides <Arrow />
        </a>
      </aside>
    );
  return (
    <>
      <Signup
        tool={topic === "tool"}
        sharedScene={sharedScene}
        closing={closing}
        source={source}
        legacy={legacy}
        mock={local}
      />
      {source === "footer" &&
        ready &&
        process.env.NEWSLETTER_PROMPTS === "1" && <Prompts mock={local} />}
    </>
  );
}
