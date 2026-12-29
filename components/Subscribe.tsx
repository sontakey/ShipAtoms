import { ActionLink } from "@/components/ShellKit";
import { Scene } from "./Scene";
import { ready, local } from "@/lib/newsletter/transport.mjs";
import { Arrow } from "./Arrow";
import { issues, issuePath } from "@/lib/newsletter/issues";
import Signup, { Prompts } from "./Signup";
export default function Subscribe({
  source,
  closing = false,
  topic = "hardware",
}: {
  source: string;
  closing?: boolean;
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
        <ActionLink href="/guides">
          Read the guides <Arrow />
        </ActionLink>
      </aside>
    );
  return (
    <Signup
      sample={issuePath(issues[0].slug)}
      tool={topic === "tool"}
      closing={closing}
      source={source}
      legacy={legacy}
      mock={local}
    />
  );
}

// The footer signup can be hidden when a page has its own form.
export function NewsletterPrompts() {
  return ready && process.env.NEWSLETTER_PROMPTS === "1" ? (
    <Prompts mock={local} />
  ) : null;
}

export function InlineNotes() {
  return (
    <div className="inline-notes">
      <Subscribe source="content" />
    </div>
  );
}
