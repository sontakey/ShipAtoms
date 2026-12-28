import { ActionLink } from "@/components/ShellKit";
import { AccountPage } from "../AccountPage";
export const metadata = {
  title: "Field Notes preferences",
  robots: { index: false, follow: false },
};
export default function Page() {
  return (
    <AccountPage label="Delivery">
      <h1>Email preferences</h1>
      <p>
        Field Notes arrives once a week on Mondays. To stop delivery, use the
        unsubscribe link at the bottom of your latest issue. This only changes
        Field Notes.
      </p>
      <ActionLink primary href="/newsletter/archive">
        Read the archive
      </ActionLink>
    </AccountPage>
  );
}
