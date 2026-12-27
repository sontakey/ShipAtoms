import { Platforms } from "@/components/Platforms";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/platforms");
export default function Page() {
  return <Platforms />;
}
