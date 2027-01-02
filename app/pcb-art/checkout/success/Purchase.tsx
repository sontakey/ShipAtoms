"use client";
import { useEffect } from "react";
import { gaItem, trackPurchase } from "@/lib/checkout/ga";
import { cart } from "../cart";

type Props = {
  order: {
    id: string;
    livemode: boolean;
    total: number;
    shipping: number;
    coupon: string;
    items: { sku: string; name: string; quantity: number; unitCents: number }[];
  };
};
// Sends GA4 purchase once per order and clears the cart.
export default function Purchase({ order }: Props) {
  useEffect(() => {
    trackPurchase({
      transaction_id: order.id,
      value: order.total / 100,
      currency: "USD",
      shipping: order.shipping / 100,
      coupon: order.coupon,
      items: order.items.map((i) => ({
        ...gaItem(i.sku, i.quantity, i.name),
        price: i.unitCents / 100,
      })),
    }, order.livemode);
    cart.clear();
  }, [order]);
  return null;
}
