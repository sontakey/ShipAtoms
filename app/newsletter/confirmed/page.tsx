import { Confirmed } from "@/components/Signup";
export const metadata = {
  title: "Field Notes | ShipAtoms",
  robots: { index: false, follow: false },
};
const states = {
  ok: [
    "You're on the list.",
    "Start with the project index. Filter by license or hardware, then open the repository to see what you can build.",
  ],
  expired: [
    "This link has expired.",
    "Confirmation links last 48 hours. Sign up again for a fresh link.",
  ],
  invalid: [
    "This link isn't valid.",
    "It may have been used already. Check your latest email or request a new link.",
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
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const [heading, detail] = Object.hasOwn(states, status || "")
    ? states[status as keyof typeof states]
    : states.invalid;
  return (
    <section className="wrap nl-page">
      <div>
        <small>SHIPATOMS / FIELD NOTES</small>
        <h1>{heading}</h1>
        <p>{detail}</p>
        {status === "ok" ? (
          <>
            <Confirmed />
            <a className="btn primary" href="/api/newsletter/download" download>
              Project index / CSV
            </a>
            <a className="btn" href="/api/newsletter/download?tools=1" download>
              Tool guide / Markdown
            </a>
            <p>Know someone building their first board?</p>
            <a
              className="btn"
              href="mailto:?subject=ShipAtoms%20Field%20Notes&body=https%3A%2F%2Fshipatoms.com%2F%23newsletter"
            >
              Share Field Notes
            </a>
          </>
        ) : (
          <a className="btn primary" href="/#newsletter">
            Back to ShipAtoms
          </a>
        )}
      </div>
      <img
        className="nl-account"
        width="600"
        height="650"
        alt=""
        src="/images/newsletter/modal.webp"
      />
    </section>
  );
}
