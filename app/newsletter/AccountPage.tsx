import { Breadcrumb } from "@/components/PageKit";
export function AccountPage({ children }: { children: React.ReactNode }) {
  return (
    <section className="wrap nl-page">
      <div>
        <Breadcrumb parent={["/newsletter", "Field Notes"]}>Subscription</Breadcrumb>
        {children}
      </div>
      <div className="nl-mailbox" aria-hidden="true" />
    </section>
  );
}
