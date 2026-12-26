import { digest } from "@/lib/exports";
export const dynamic = "force-static";
export function GET() {
  return digest(false);
}
