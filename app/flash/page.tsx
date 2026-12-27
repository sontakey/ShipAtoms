import { Hub } from "@/components/Hub";
import Flash from "./Flash";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/flash");
export default function Page() {
  return (
    <Hub path="/flash">
      <a href="/build-packs">Browse project build packs</a>
      <Flash />
    </Hub>
  );
}
