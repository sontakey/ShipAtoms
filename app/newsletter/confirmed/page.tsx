import { validRef, shareUrl } from "@/lib/newsletter/tokens";
import { ActionLink } from "@/components/ShellKit";
import { AccountPage } from "../AccountPage";
import { Confirmed } from "@/components/Signup";
export const metadata = {
  title: "Field Notes | ShipAtoms",
  robots: { index: false, follow: false },
};
const states = {
  ok: [
    "You’re on the list.",
    "Your email is confirmed. Field Notes arrives every Monday. Download the project index and tool guide to plan your next build.",
  ],
  expired: [
    "This link has expired.",
    "Confirmation links last 48 hours. Sign up again for a fresh link.",
  ],
  invalid: [
    "This link isn't valid.",
    "The link may be incomplete. Check your latest email or request a new link.",
  ],
  preferences: [
    "Check your email preferences.",
    "Delivery is disabled for this address. Your existing email preferences are unchanged.",
  ],
  error: [
    "We couldn't confirm yet.",
    "Please try the link again in a few minutes.",
  ],
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; share?: string }>;
}) {
  const { status, share } = await searchParams;
  const code = validRef(share);
  const [heading, detail] = Object.hasOwn(states, status || "")
    ? states[status as keyof typeof states]
    : states.invalid;
  return (
    <AccountPage
      label={status === "ok" ? "Confirmed" : "Confirmation"}
      delivered={status === "ok"}
    >
      <h1>{heading}</h1>
      <p>{detail}</p>
      {status === "ok" ? (
        <>
          <Confirmed />
          <ActionLink primary href="/newsletter/pack">
            Open the Build-Guide Pack
          </ActionLink>
          {code && (
            <p style={{ overflowWrap: "anywhere" }}>
              Your referral link <a href={shareUrl(code)}>{shareUrl(code)}</a>
            </p>
          )}
          <div className="nl-downloads">
            <a href="/api/newsletter/download" download>
              <strong>Project index</strong>
              <span>CSV</span>
            </a>
            <a href="/api/newsletter/download?tools=1" download>
              <strong>Tool guide</strong>
              <span>Markdown</span>
            </a>
          </div>
          <ActionLink primary href="/newsletter/archive">
            Read the archive
          </ActionLink>
          <a
            className="nl-share"
            href={
              "mailto:?subject=ShipAtoms%20Field%20Notes&body=" +
              encodeURIComponent(
                code ? shareUrl(code) : "https://shipatoms.com/newsletter",
              )
            }
          >
            Share Field Notes
          </a>
        </>
      ) : (
        <ActionLink primary href="/newsletter">
          {status === "expired" || status === "invalid"
            ? "Request a fresh link"
            : "Back to Field Notes"}
        </ActionLink>
      )}
    </AccountPage>
  );
}
