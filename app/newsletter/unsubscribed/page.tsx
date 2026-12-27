export const metadata = {
  title: "Unsubscribe | ShipAtoms",
  robots: { index: false, follow: false },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  return (
    <section className="wrap nl-page">
      <div>
        <small>SHIPATOMS / FIELD NOTES</small>
        <h1>
          {status === "ok"
            ? "You're unsubscribed."
            : "We couldn't unsubscribe you."}
        </h1>
        <p>
          {status === "ok"
            ? "You won't receive Field Notes. Your other email preferences are unchanged."
            : status === "error"
              ? "Please try again in a few minutes."
              : "Open the unsubscribe link in your latest email."}
        </p>
        <a className="btn" href="/">
          Back to ShipAtoms
        </a>
      </div>
      <img
        className="nl-account"
        width="600"
        height="650"
        alt=""
        src="/images/newsletter/feature-collections.webp"
      />
    </section>
  );
}
