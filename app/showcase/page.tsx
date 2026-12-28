import { Schema } from "@/components/Schema";
import Studio from "@/components/Studio";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/showcase");
export default function Showcase() {
  return (
    <>
      <Schema path="/showcase" />
      <Studio />
    </>
  );
}
