import Studio from "@/components/Studio";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/showcase");
export default function Showcase() {
  return <Studio />;
}
