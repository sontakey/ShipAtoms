import { z } from "zod";
import { isAdmin } from "@/lib/checkout/admin";
import { sendEmail, shippedEmail } from "@/lib/checkout/emails";
import { requestOrigin } from "@/lib/checkout/server";
import { checkoutStore } from "@/lib/checkout/store";

export const dynamic = "force-dynamic";
const body = z.object({
  carrier: z.string().trim().min(2).max(40),
  tracking: z.string().trim().regex(/^[A-Za-z0-9 -]{6,40}$/),
});

// Marks a paid order shipped and emails the customer once.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  if (!isAdmin(req)) return Response.json({ message: "Unauthorized" }, { status: 401 });
  const { orderId } = await params;
  let parsed;
  try {
    parsed = body.safeParse(await req.json());
  } catch {
    parsed = undefined;
  }
  if (!parsed?.success)
    return Response.json({ message: "Send carrier and tracking." }, { status: 400 });
  const store = await checkoutStore();
  const order = await store.getOrder(orderId);
  if (!order) return Response.json({ message: "No such order" }, { status: 404 });
  if (order.status !== "paid" && order.status !== "shipped")
    return Response.json({ message: "Order is not paid" }, { status: 409 });
  const shipment = {
    carrier: parsed.data.carrier,
    tracking: parsed.data.tracking,
    shippedAt: order.shipment?.shippedAt ?? new Date().toISOString(),
  };
  let updated = await store.updateOrder(orderId, { status: "shipped", shipment });
  const same =
    order.shipment?.tracking === shipment.tracking && order.emailsSent.includes("shipped");
  if (!same && updated) {
    await sendEmail(shippedEmail(updated, requestOrigin(req)), store, { orderId });
    updated = await store.updateOrder(orderId, { emailsSent: ["shipped"] });
  }
  return Response.json({ order: updated, emailed: !same });
}
