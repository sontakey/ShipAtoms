import { pageInfo } from "@/lib";
import { Policy } from "../Policy";
import "../policy.css";

export const metadata = pageInfo("/pcb-art/terms");

export default function Terms() {
  return (
    <Policy
      path="/pcb-art/terms"
      title="Terms of sale"
      summary="The rules for buying PCB art from ShipAtoms, in plain words."
      updated="January 2, 2027"
    >
      <h2 id="what">What you buy</h2>
      <p>
        Each board is a gold-finished collector board made on a circuit board
        line. It has no electronics and does not power on.
      </p>
      <h2 id="editions">Edition certificates</h2>
      <p>
        Each design is an edition of 250. Your order includes a numbered
        certificate card for each board. The number is on the card, not on the
        board, and we assign it in order of payment.
      </p>
      <h2 id="prices">Prices and payment</h2>
      <p>
        Prices are in US dollars. Stripe handles payment and we never see your
        card number. Discount codes apply once per order.
      </p>
      <h2 id="look">How boards look</h2>
      <p>
        Renders show the design. Real gold, mask color and fine lines vary a
        little from board to board. That is normal for PCB fabrication.
      </p>
      <h2 id="art">Artwork</h2>
      <p>
        ShipAtoms owns the designs. Buying a board gives you the board, not the
        right to sell copies of the artwork.
      </p>
      <h2 id="contact">Contact</h2>
      <p>
        Email{" "}
        <a href="mailto:hello@shipatoms.com">hello@shipatoms.com</a>. See also{" "}
        <a href="/pcb-art/shipping">shipping</a> and{" "}
        <a href="/pcb-art/returns">returns</a>.
      </p>
    </Policy>
  );
}
