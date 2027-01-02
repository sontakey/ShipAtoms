import { Schema } from "@/components/Schema";
import { ActionLink } from "@/components/ShellKit";
import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import { Panel, SectionHeading } from "@/components/LibraryKit";
import { pageInfo } from "@/lib";
import styles from "./privacy.module.css";

export const metadata = pageInfo("/privacy");

export default function Privacy() {
  return (
    <article className={`wrap ${styles.page}`}>
      <Schema path="/privacy" />
      <Breadcrumb>Privacy</Breadcrumb>
      <PageHero
        art="projects"
        summary="What ShipAtoms collects when you browse, subscribe to Field Notes, follow a store link or connect an AI agent to the ShipAtoms MCP server, and what stays on your device."
      >
        Privacy policy
      </PageHero>
      <p className={styles.updated}>Last updated January 2, 2027</p>
      <SectionNav label="Privacy policy">
        <a href="#analytics">Analytics</a>
        <a href="#hosting">Hosting</a>
        <a href="#membership">Membership</a>
        <a href="#newsletter">Newsletter</a>
        <a href="#submissions">Build submissions</a>
        <a href="#mcp">MCP server</a>
        <a href="#affiliates">Affiliate links</a>
        <a href="#orders">PCB art orders</a>
        <a href="#storage">Browser storage</a>
        <a href="#contact">Contact</a>
      </SectionNav>

      <SectionHeading id="cookies">Cookies</SectionHeading>
      <p>Google uses _ga and _ga_TY7HHWE8EP for visits and sessions for up to two years. For 13 months sa_vid holds a random visitor ID, sa_ft and sa_lt remember the first and latest campaign, landing path, referring site and date, and sa_consent remembers your choice. sa_region remembers for one day whether we need to ask.</p>
      <p>In the EU, EEA, UK and Switzerland, we ask first. Decline in the banner or open Cookie settings in the footer anytime. Google can still receive cookieless measurements. Turn on Do Not Track or Global Privacy Control to stop both analytics services.</p>
      <p>Staff can mark visits as internal for 13 months with ?internal=1 and clear sa_internal with ?internal=0. This label lets us filter reports and does not stop collection.</p>
      <SectionHeading id="analytics">Analytics</SectionHeading>
      <p>
        ShipAtoms uses Google Analytics 4 (measurement ID G-TY7HHWE8EP) and
        Ahrefs Web Analytics to understand which pages and resources people
        use. Both load only on shipatoms.com and www.shipatoms.com, after the
        page has loaded.
      </p>
      <ul>
        <li>
          Neither loads if your browser sends Do Not Track or Global Privacy
          Control.
        </li>
        <li>
          Google Analytics receives the page path, and only campaign
          parameters (such as <code>utm_*</code>) and a few known{" "}
          <code>ref</code> values are kept from the address. Search terms and
          planner inputs in the URL are removed before they are sent.
        </li>
        <li>
          We record some interactions as Google Analytics events, such as
          clicks on store links (including the product, merchant and whether
          the link is an affiliate link), clicks through to GitHub
          repositories, catalog downloads and use of the interactive tools.
        </li>
        <li>
          Google Analytics sets its own cookies to distinguish visits. See{" "}
          <a href="https://policies.google.com/technologies/partner-sites">
            how Google uses information from sites that use its services
          </a>
          .
        </li>
      </ul>

      <SectionHeading id="hosting">Hosting and server logs</SectionHeading>
      <p>
        ShipAtoms is hosted on Vercel. As with any web host, Vercel processes
        technical request data, such as your IP address, browser user agent
        and the requested URL, to deliver pages and keep the service secure.
      </p>

      <SectionHeading id="membership">Free accounts</SectionHeading>
      <p>Clerk handles sign-in and uses cookies to keep you signed in. We keep your saved design links, projects, followed boards and preferences in your private Clerk profile. A separate sa_member cookie helps us show the account link.</p>
      <p>If you sign in to save something, your tab holds that design link or project name until you reach Account or close the tab. We ignore pending saves after 30 minutes.</p>
      <p>When checkout is open, we match your verified primary email to Stripe orders, including guest orders. If you request Field Notes, we send your address to Resend. Confirm by email to join the list.</p>
      <p>To delete your account and saves, open your profile in Account, choose Manage account, then Security and Delete account. Order records stay separate. Use the unsubscribe link in any issue to stop Field Notes.</p>
      <SectionHeading id="newsletter">Field Notes newsletter</SectionHeading>
      <p>
        If you subscribe to ShipAtoms Field Notes, we ask for your email
        address and your agreement to receive the newsletter. We use{" "}
        <a href="https://resend.com/legal/privacy-policy">Resend</a> to send
        the confirmation email, a welcome email and each weekly issue.
      </p>
      <ul>
        <li>
          Nothing is sent until you confirm through the link in the
          confirmation email (double opt-in).
        </li>
        <li>
          The signup endpoint reads your IP address to limit repeated
          requests. Where the site keeps its own subscriber records, it stores
          a hashed form of that IP address with the pending signup.
        </li>
        <li>
          If you arrive through a referral link, the referral code is carried
          in the signed confirmation link so the referral can be credited.
        </li>
        <li>
          Every issue includes an unsubscribe link, and unsubscribing stops
          Field Notes.
        </li>
      </ul>

      <SectionHeading id="submissions">Build submissions</SectionHeading>
      <p>
        If you submit a build, the repository link, demo link, email address,
        hardware and notes you enter are emailed through Resend to the
        ShipAtoms Field Notes inbox so we can review them. Your email address
        is used to reply to you.
      </p>

      <SectionHeading id="mcp">ShipAtoms MCP server</SectionHeading>
      <p>
        The MCP server at <code>/api/mcp</code> gives AI agents read-only
        access to the catalog. It does not require an account and does not set
        cookies. For each tool call, the server writes a log entry with the
        tool name, the number of results and whether the result was empty.
      </p>
      <ul>
        <li>
          When a search returns no results, the entry also keeps the hardware
          terms and part numbers from the query that match a list of known
          terms, so we can see what is missing from the catalog. Other free
          text is dropped.
        </li>
        <li>
          Invalid calls are logged with an invalid flag and without the
          arguments.
        </li>
        <li>
          These entries do not include your IP address, cookies or account
          details. Like other requests, the hosting provider may still process
          standard request data.
        </li>
        <li>Please keep secrets and personal information out of queries.</li>
      </ul>

      <SectionHeading id="affiliates">Affiliate and store links</SectionHeading>
      <p>
        Some links to buy hardware are affiliate links to Amazon (Amazon
        Associates), Seeed Studio, SparkFun, LILYGO, Elecrow via Awin, Omi, PCBWay and DFRobot. If you buy through one of
        them, ShipAtoms may earn a commission at no extra cost to you.
      </p>
      <p>
        When you follow a link, the store receives the visit and may set its own
        cookies under its own privacy policy. ShipAtoms does not receive your
        payment details.
      </p>

      <SectionHeading id="orders">PCB art orders</SectionHeading>
      <p>When you buy PCB art, Stripe collects your card, email and shipping address. We never see your card number. We keep your email, address, items, edition numbers and any gift note to make and ship the order.</p>
      <p>If you tick &ldquo;Email me a link if I leave my cart&rdquo;, we store that email with your cart and send one reminder if checkout expires. Each reminder has an unsubscribe link. Without the tick we send nothing.</p>
      <p>We keep order records for seven years for tax reasons. Email hello@shipatoms.com to see or correct yours.</p>
      <SectionHeading id="storage">What stays in your browser</SectionHeading>
      <ul>
        <li>
          <code>pcb-studio-v2</code> saves your PCB Art Studio draft, including
          converted artwork, on this device. Remix links include your settings,
          text and QR content. Choosing a short link saves these settings on the
          server. A link for an upload also saves a grayscale copy of your
          artwork. Anyone with the link can view and remix the design.
        </li>
        <li>
          <code>sa_cart_v1</code> in local storage keeps your PCB art cart and
          gift settings. <code>sa_purchase_sent</code> in session storage stops
          one order from being counted twice in analytics.
        </li>
        <li>
          <code>shipatoms-theme-v2</code> in local storage remembers whether
          you chose the light or dark theme.
        </li>
        <li>
          <code>sa-dismiss</code> in local storage and <code>sa-shown</code>{" "}
          in session storage remember when you dismissed or were shown the
          newsletter prompt, so it does not keep reappearing.
        </li>
        <li>
          <code>shipatoms-search</code> in local storage keeps your four most
          recent search terms so the search dialog can offer them again.
        </li>
        <li>
          <code>shipatoms.build-finder.v1</code> in local storage remembers the
          parts you selected in the build finder.
        </li>
        <li>
          Keys starting with <code>shipatoms:lab:</code> in local storage
          remember which checklist steps you ticked on lab pages.
        </li>
        <li>
          <code>sa_sub</code> is a cookie set for up to one year after you
          confirm a newsletter subscription, so the site stops showing signup
          prompts to subscribers.
        </li>
      </ul>
      <p>
        You can clear these at any time in your browser settings. Fonts and
        images are served from shipatoms.com.
      </p>

      <SectionHeading id="contact">Contact</SectionHeading>
      <Panel title="Questions about privacy" art="newsletter">
        <p>
          To ask about this policy, or to ask for your newsletter details to
          be removed, email Sameer at{" "}
          <a href="mailto:sontakey@gmail.com?subject=ShipAtoms%20privacy">
            sontakey@gmail.com
          </a>
          . You can also read how the MCP server works on the{" "}
          <a href="/mcp">ShipAtoms MCP page</a>.
        </p>
        <ActionLink href="mailto:sontakey@gmail.com?subject=ShipAtoms%20privacy">
          Email Sameer about privacy
        </ActionLink>
      </Panel>
    </article>
  );
}
