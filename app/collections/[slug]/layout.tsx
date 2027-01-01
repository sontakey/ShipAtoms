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
      <PillarBacklink path={"/collections/" + p.slug} />
      <LeadersLink from={"/collections/" + p.slug} />
    </>
  );
}
