import { Breadcrumb } from "@/components/PageKit";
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
        <Breadcrumb parent={["/newsletter", "Field Notes"]}>{label}</Breadcrumb>
        {children}
      </div>
      <DispatchScene art="post" delivered={delivered} />
    </section>
  );
}
