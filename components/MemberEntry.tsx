import { notFound } from "next/navigation";
import { memberMode } from "@/lib/member-mode";
import { MemberAuth } from "./MemberAuth";
import { Breadcrumb, PageHero } from "./PageKit";
import "@/app/account/member.css";
export function MemberEntry({ signup = false }: { signup?: boolean }) {
  const mode = memberMode();
  if (mode === "off") notFound();
  const title = signup ? "Create an account" : "Sign in";
  return (
    <article className="wrap membership">
      <Breadcrumb>{title}</Breadcrumb>
      <div className="memberEntry">
        <PageHero
          art="projects"
          summary="Save PCB designs and projects. Follow the boards you use."
        >
          {title} to ShipAtoms
        </PageHero>
        {mode === "demo" ? (
          <section>
            <small>LOCAL PREVIEW</small>
            <h2>Free membership</h2>
            <p>Try the account with sample saves. No email needed.</p>
            <a className="memberSave" href="/account">
              Open demo account
            </a>
          </section>
        ) : (
          <MemberAuth signup={signup} />
        )}
      </div>
    </article>
  );
}
