import { clerkMiddleware } from "@clerk/nextjs/server";
import {
  NextResponse,
  type NextRequest,
  type NextFetchEvent,
} from "next/server";
import { memberMode } from "./lib/member-mode";
export default function proxy(req: NextRequest, event: NextFetchEvent) {
  if (memberMode() !== "clerk") return NextResponse.next();
  return clerkMiddleware(async (auth) => {
    const { userId } = await auth();
    const res = NextResponse.next();
    res.cookies.set("sa_member", userId ? "1" : "", {
      path: "/",
      sameSite: "lax",
      maxAge: userId ? 86400 : 0,
    });
    return res;
  })(req, event);
}
export const config = {
  matcher: ["/account(.*)", "/sign-in(.*)", "/sign-up(.*)", "/api/account(.*)"],
};
