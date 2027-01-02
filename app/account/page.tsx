import { notFound, redirect } from "next/navigation";
import { memberMode } from "@/lib/member-mode";
import { identity, catalog, feed } from "@/lib/member-server";
import { platforms } from "@/lib/platforms";
import { releases, originalPath } from "@/lib/pcb-art-studio/originals";
import { checkoutEnabled } from "@/lib/checkout/flags";
import { stripeClient } from "@/lib/checkout/stripe";
import { StripeStore } from "@/lib/checkout/stripe-store";
import { MemberAuth } from "@/components/MemberAuth";
import { Breadcrumb, PageHero } from "@/components/PageKit";
import { ready } from "@/lib/newsletter/transport.mjs";
import Signup from "@/components/Signup";
import { Actions } from "./Actions";
import "./member.css";
export const dynamic = "force-dynamic";
export const metadata = { title: "Account | ShipAtoms" };
async function Orders({ email }: { email: string }) {
  if (!email) return <p>Verify your email to see guest orders.</p>;
  try {
    const orders = await new StripeStore(stripeClient()).memberOrders(email);
    return orders.length ? (
      orders.map((o) => (
        <p key={o.id}>
          {o.createdAt.slice(0, 10)} · {o.id} · {o.status}{" "}
          {o.shipment && o.shipment.carrier + " " + o.shipment.tracking}
        </p>
      ))
    ) : (
      <p>No orders for this email yet.</p>
    );
  } catch {
    return <p>We could not load orders. Try again later.</p>;
  }
}
export default async function Account() {
  if (memberMode() === "off") notFound();
  const account = await identity();
  if (!account) redirect("/sign-in?redirect_url=%2Faccount");
  const { member: m, email, user } = account;
  const items = feed(m.follows);
  const body = (
    <Actions
      sections={[
        "Designs",
        "Projects",
        "Devices",
        "Preferences",
        ...(checkoutEnabled ? ["Orders"] : []),
      ]}
    >
      <section id="designs">
        <h2>
          Saved designs <small>{m.designs.length} / 25</small>
        </h2>
        {m.designs.map((d) => {
          const path = "/tools/pcb-art-studio/s/" + d.code;
          return (
            <div className="memberRow" key={d.code}>
              <a href={path}>{d.name}</a>
              <button data-kind="copy" value={path}>
                Copy link
              </button>
              <button data-kind="delete" value={d.code}>
                Delete
              </button>
            </div>
          );
        })}
        {!m.designs.length && (
          <a href="/tools/pcb-art-studio">Start a design in PCB Art Studio</a>
        )}
      </section>
      <section id="projects">
        <h2>
          Saved projects <small>{m.projects.length} / 50</small>
        </h2>
        {m.projects.map(({ slug }) => {
          const p = catalog.get(slug);
          return (
            <div className="memberRow" key={slug}>
              {p ? <a href={p.href}>{p.name}</a> : <span>{slug}</span>}
              <button data-kind="remove" value={slug}>
                Remove
              </button>
            </div>
          );
        })}
        {!m.projects.length && <a href="/catalog">Find a project to save</a>}
      </section>
      <section id="devices">
        <h2>Follow boards</h2>
        <div className="memberChoices">
          {platforms.map((p) => (
            <button
              key={p.slug}
              data-kind="follow"
              value={p.slug}
              aria-pressed={m.follows.includes(p.slug)}
            >
              {p.name}
            </button>
          ))}
        </div>
        {m.preferences.deviceAlerts && (
          <>
            <h3>New for your devices</h3>
            {!items.length && (
              <p>Follow a board to see recent project updates here.</p>
            )}
            {items.map((p) => (
              <div className="memberRow" key={p.slug}>
                <a href={"/projects/" + p.slug}>{p.name}</a>
                <small>{p.pushed.slice(0, 10)}</small>
              </div>
            ))}
          </>
        )}
      </section>
      <section id="preferences">
        <h2>Preferences</h2>
        <p>Choose what appears in your account.</p>
        <div className="memberChoices">
          {(["deviceAlerts", "pcbArtDrops"] as const).map((k) => (
            <button
              key={k}
              data-kind="preference"
              value={k}
              aria-pressed={m.preferences[k]}
            >
              {k === "deviceAlerts" ? "Device updates" : "PCB art drops"}
            </button>
          ))}
        </div>
        {m.preferences.pcbArtDrops &&
          releases.map((r) => (
            <div className="memberRow" key={r.slug}>
              <a href={originalPath(r)}>{r.name}</a>
            </div>
          ))}
        <h3>Weekly email</h3>
        {m.preferences.newsletterOptIn && (
          <p>
            You requested Field Notes. Confirm by email. Unsubscribe in any
            issue.
          </p>
        )}
        {email && ready ? (
          <Signup memberEmail={email} source="content" />
        ) : (
          <p>
            {email
              ? "Field Notes signups are closed."
              : user
                ? "Verify your email to request Field Notes."
                : "Field Notes is off in this local preview."}
          </p>
        )}
      </section>
      {checkoutEnabled && (
        <section id="orders">
          <h2>Orders</h2>
          <Orders email={email} />
        </section>
      )}
    </Actions>
  );
  return (
    <article className="wrap membership">
      <Breadcrumb>Account</Breadcrumb>
      <PageHero
        art="projects"
        summary={
          user
            ? "Your saved work and board updates."
            : "Local preview with sample saves."
        }
      >
        My account
      </PageHero>
      {user ? <MemberAuth>{body}</MemberAuth> : body}
    </article>
  );
}
