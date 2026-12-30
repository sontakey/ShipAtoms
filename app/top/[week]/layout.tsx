import { PillarBacklink } from "@/components/PillarBacklink";
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ week: string }>;
}) {
  const p = await params;
  return (
    <>
      {children}
      <PillarBacklink path={"/top/" + p.week} />
    </>
  );
}
