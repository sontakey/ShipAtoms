import { PillarBacklink } from "@/components/PillarBacklink";
import { Directory } from "./Directory";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/flash");
export default function Page() {
  return <><Directory /><PillarBacklink path="/flash" /></>;
}
