import { AccountPage } from "../AccountPage";
export const metadata = {
  title: "Field Notes preferences",
  robots: { index: false, follow: false },
};
export default function Page() {
  return (
    <AccountPage image="feature-blog.webp">
      <h1>Email preferences</h1>
      <p>
        Use the unsubscribe link in your latest Field Notes email to change your
        subscription.
      </p>
      <a className="btn primary" href="/newsletter/archive">
        Read the archive
      </a>
    </AccountPage>
  );
}
