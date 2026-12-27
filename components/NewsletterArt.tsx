import { Scene } from "./Scene";

// Keep theme selection in CSS so it follows the site switch before hydration.
export default function NewsletterArt({
  art,
  tile = false,
  eager = false,
}: {
  art:
    | "projects"
    | "software"
    | "blog"
    | "hero"
    | "robots"
    | "cover"
    | "inline"
    | "modal";
  tile?: boolean;
  eager?: boolean;
}) {
  return (
    <Scene
      art={`field-${art}`}
      variant={tile ? "tile" : "backdrop"}
      eager={eager}
    />
  );
}
