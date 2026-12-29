import { pageInfo } from "@/lib";
import { Top } from "./Top";
export const metadata = pageInfo("/top");
export default function Page() {
  return <Top />;
}
