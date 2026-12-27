import { AccountPage } from "../AccountPage";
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
    <AccountPage image="feature-collections.webp">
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
    </AccountPage>
  );
}
