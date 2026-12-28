import DispatchScene from "@/components/DispatchScene";
export function AccountPage({
  children,
  label,
  delivered,
}: {
  children: React.ReactNode;
  label: string;
  delivered?: boolean;
}) {
  return (
    <section className="wrap nl-page">
      <div>
        <small>
          Field Notes <span>/</span> {label}
        </small>
        {children}
      </div>
      <DispatchScene art="post" delivered={delivered} />
    </section>
  );
}
