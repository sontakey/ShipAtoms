import { pageInfo } from "@/lib";
import { Policy } from "../Policy";
import "../policy.css";

export const metadata = pageInfo("/pcb-art/shipping");

export default function Shipping() {
  return (
    <Policy
      path="/pcb-art/shipping"
      title="Shipping and lead times"
      summary="Every board is made to order. Here is how long that takes and what shipping costs."
      updated="January 2, 2027"
    >
      <h2 id="lead-time">Lead time</h2>
      <p>
        We order your boards from the fab after you pay. Fabrication and our
        check take 5 to 10 business days. Then US delivery takes 3 to 5 days.
      </p>
      <p>Personalized boards can take 2 extra business days for the layout check.</p>
      <h2 id="rates">Rates</h2>
      <ul>
        <li>US orders of $75 or more ship free.</li>
        <li>US orders under $75: $6.95 standard.</li>
        <li>International: $16.95 flat.</li>
      </ul>
      <h2 id="countries">Where we ship</h2>
      <p>
        United States, Canada, the United Kingdom, Australia, Germany, France,
        Japan, Singapore, the Netherlands and Sweden.
      </p>
      <p>
        International buyers pay any duties or taxes on arrival. Carriers
        usually take 7 to 15 business days outside the US.
      </p>
      <h2 id="tracking">Tracking</h2>
      <p>We email a tracking number the day your boards ship.</p>
      <p>
        Questions? Email <a href="mailto:hello@shipatoms.com">hello@shipatoms.com</a>.
      </p>
    </Policy>
  );
}
