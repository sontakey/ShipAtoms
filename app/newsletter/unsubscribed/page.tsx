import { ActionLink } from "@/components/ShellKit";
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
    <AccountPage label={status === "ok" ? "Delivery stopped" : "Delivery"}>
      <h1>
        {status === "ok"
          ? "You're unsubscribed."
          : "We couldn't unsubscribe you."}
      </h1>
      <p>
        {status === "ok"
          ? "We've stopped sending Field Notes to this address. You can still read every issue in the archive."
          : status === "error"
            ? "We couldn’t save this change. Try the link again in a few minutes."
            : "Open the unsubscribe link in your latest email."}
      </p>
      <ActionLink primary href="/newsletter/archive">
        Read the archive
      </ActionLink>
      {status !== "ok" && (
        <a className="nl-share" href="/newsletter/preferences">
          Email preferences
        </a>
      )}
    </AccountPage>
  );
}
