import { saveError, sameOriginJson } from "@/lib/member-security";
import { resolveDraft, storedCode } from "@/lib/pcb-art-studio/storage";
import { POST as subscribe } from "@/app/api/newsletter/route";
import { clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { bounded } from "@/lib/newsletter/http";
import { identity, catalog } from "@/lib/member-server";
import { budget, changeMember } from "@/lib/member-data";
import { platforms } from "@/lib/platforms";
export async function POST(req: Request) {
  const fail = (message: string, status = 400) =>
    Response.json({ message }, { status });
  if (!sameOriginJson(req)) return fail("Invalid request.", 403);
  const account = await identity();
  if (!account) return fail("Sign in first.", 401);
  const { user, member } = account;
  let next;
  try {
    const action = JSON.parse((await bounded(req, 8192)) ?? "");
    if (action?.kind === "newsletter") {
      if (!user || !account.email || action.consent !== true)
        return fail("Verify your email first.");
      const response = await subscribe(
        new Request(req.url, {
          method: "POST",
          headers: req.headers,
          body: JSON.stringify({ ...action, email: account.email }),
        }),
      );
      if (!response.ok) return response;
      action.value = "requested";
    }
    let uploadedName;
    if (
      action?.kind === "design" &&
      typeof action.value === "string" &&
      storedCode.test(action.value)
    ) {
      const draft = await resolveDraft(action.value);
      if (!draft) return fail("This remix link is unavailable.");
      uploadedName = draft.design.title;
    }
    next = changeMember(
      member,
      action,
      new Set(catalog.keys()),
      new Set(platforms.map((p) => p.slug)),
      uploadedName,
    );
    budget(
      {
        privateMetadata: { ...user?.privateMetadata, shipatoms: next },
        publicMetadata: user?.publicMetadata,
        unsafeMetadata: user?.unsafeMetadata,
      },
      8192,
    );
  } catch (error) {
    return saveError(error);
  }
  const res = NextResponse.json({ ok: true });
  if (user)
    await (
      await clerkClient()
    ).users.updateUserMetadata(user.id, {
      privateMetadata: { shipatoms: next },
    });
  else
    res.cookies.set("sa_demo", JSON.stringify(next), {
      httpOnly: true,
      sameSite: "strict",
      path: "/",
    });
  return res;
}
