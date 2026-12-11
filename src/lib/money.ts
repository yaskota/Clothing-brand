const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** Format paise as rupees, e.g. 79900 -> ₹799 */
export const formatPrice = (paise: number) => inr.format(paise / 100);

export const rupeesToPaise = (rupees: number) => Math.round(rupees * 100);

export function shippingFor(subtotalPaise: number) {
  const freeOver = rupeesToPaise(Number(process.env.NEXT_PUBLIC_FREE_SHIPPING_OVER ?? 999));
  const fee = rupeesToPaise(Number(process.env.NEXT_PUBLIC_SHIPPING_FEE ?? 79));
  return subtotalPaise === 0 || subtotalPaise >= freeOver ? 0 : fee;
}

/** Extra charge in paise for custom text on one side. */
export const TEXT_PRICE = 9900;
