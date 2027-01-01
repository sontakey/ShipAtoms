import { PillarBacklink } from "@/components/PillarBacklink";
import { LeadersLink } from "@/components/LeadersLink";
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
      <LeadersLink from={"/" + p.section + "/" + p.slug} />
    </>
  );
}
