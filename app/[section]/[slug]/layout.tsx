import { PillarBacklink } from "@/components/PillarBacklink";
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ section: string; slug: string }>;
}) {
  const p = await params;
  return (
    <>
      {children}
      <PillarBacklink path={"/" + p.section + "/" + p.slug} />
    </>
  );
}
