import { pageInfo } from "@/lib";
import { Policy } from "../Policy";
import "../policy.css";

export const metadata = pageInfo("/pcb-art/returns");

export default function Returns() {
  return (
    <Policy
      path="/pcb-art/returns"
      title="Returns and refunds"
      summary="If a board arrives damaged or wrong, we replace it or refund you."
      updated="January 2, 2027"
    >
      <h2 id="damaged">Damaged or wrong boards</h2>
      <p>
        Email a photo within 30 days of delivery. We send a new board or refund
        the board and its shipping. You don&apos;t need to send the old one back.
      </p>
      <h2 id="change">Changed your mind</h2>
      <p>
        Return unused boards in their sleeve within 30 days. We refund the
        board price once they arrive. Return shipping is on you.
      </p>
      <p>
        Personalized boards are made for you, so we can only replace or refund
        them if they arrive damaged or wrong.
      </p>
      <h2 id="cancel">Cancel an order</h2>
      <p>
        Email us within 24 hours of paying and we cancel before the fab starts.
        After that the boards are already in production.
      </p>
      <h2 id="how">How refunds work</h2>
      <p>
        Refunds go back to your original payment method through Stripe. Banks
        usually post them in 5 to 10 business days.
      </p>
      <p>
        Start a return at <a href="mailto:hello@shipatoms.com">hello@shipatoms.com</a> with
        your order number.
      </p>
    </Policy>
  );
}
