import { notFound } from "next/navigation";
import { memberMode } from "@/lib/member-mode";
import { MemberAuth } from "./MemberAuth";
import { Breadcrumb } from "./PageKit";
import "@/app/account/member.css";
export function MemberHero({ entry = false }: { entry?: boolean }) {
  return (
    <div className="memberHero">
      <div>
        <small>SHIPATOMS / {entry ? "FREE MEMBERSHIP" : "WORKSPACE"}</small>
        <h1>{entry ? "Your build shelf" : "My account"}</h1>
        <p>
          {entry
            ? "Keep your PCB designs and projects together. Follow boards to see what people build with them."
            : "Saved work and updates for the boards you follow."}
        </p>
      </div>
      <img src="/hero/stackchan-small.webp" alt="" />
    </div>
  );
}
export function MemberEntry({ signup = false }: { signup?: boolean }) {
  const mode = memberMode();
  if (mode === "off") notFound();
  const title = signup ? "Create an account" : "Sign in";
  return (
    <article className="wrap membership">
      <Breadcrumb>{title}</Breadcrumb>
      <div className="memberEntry">
        <MemberHero entry />
        {mode === "demo" ? (
          <section>
            <small>LOCAL PREVIEW</small>
            <h2>{title}</h2>
            <p>
              Explore a sample account with saved boards and project updates.
            </p>
            <a className="memberSave" href="/account">
              Open demo account <span aria-hidden="true">→</span>
            </a>
            <p className="memberNote">No email needed for this preview.</p>
          </section>
        ) : (
          <MemberAuth signup={signup} />
        )}
      </div>
    </article>
  );
}
