import { PillarBacklink } from "@/components/PillarBacklink";
import { LeadersLink } from "@/components/LeadersLink";
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const p = await params;
  return (
    <>
      {children}
      <PillarBacklink path={"/blog/" + p.slug} />
      <LeadersLink from={"/blog/" + p.slug} />
    </>
  );
}
