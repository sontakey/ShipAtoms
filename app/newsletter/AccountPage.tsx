export function AccountPage({ children }: { children: React.ReactNode }) {
  return (
    <section className="wrap nl-page">
      <div>
        <small>Field Notes</small>
        {children}
      </div>
      <div className="nl-mailbox" aria-hidden="true" />
    </section>
  );
}
