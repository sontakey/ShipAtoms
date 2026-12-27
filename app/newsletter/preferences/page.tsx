export const metadata = {
  title: "Field Notes preferences",
  robots: { index: false, follow: false },
};
export default function Page() {
  return (
    <section className="wrap nl-page">
      <h1>Email preferences</h1>
      <p>
        Use the unsubscribe link in your latest Field Notes email to change your
        subscription.
      </p>
      <a href="/newsletter/archive">Read the archive</a>
    </section>
  );
}
