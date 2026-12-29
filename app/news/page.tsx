import { pageInfo } from "@/lib";
import { Wire } from "./Wire";
export const metadata = pageInfo("/news");
export default function Page() {
  return <Wire />;
}
