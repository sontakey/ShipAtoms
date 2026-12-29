import { Schema } from "@/components/Schema";
import { items, labels } from "@/lib/unified";
import { pageInfo } from "@/lib";
import Explorer from "./Explorer";
export const metadata = pageInfo("/catalog");
export default function Catalog() {
  return (
    <>
      <Schema path={"/catalog"} />
      <Explorer
        items={items.slice(0, 36)}
        total={items.length}
        labels={labels}
      />
    </>
  );
}
