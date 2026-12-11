"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GarmentPreview } from "@/components/Garment";
import { formatPrice, shippingFor } from "@/lib/money";
import { useHydrated, useShop, type CartItem } from "@/store/cart";

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayOptions = Record<string, unknown> & { handler: (r: RazorpayResponse) => void };
declare global {
  interface Window {
    Razorpay?: new (o: RazorpayOptions) => { open: () => void; on: (e: string, cb: () => void) => void };
  }
}

function loadRazorpay() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

const toLine = (i: CartItem) => ({
  productId: i.productId,
  colorName: i.colorName,
  size: i.size,
  qty: i.qty,
  front: i.front ? { designId: i.front.designId ?? null, placement: i.front.placement, text: i.front.text ?? null } : null,
  back: i.back ? { designId: i.back.designId ?? null, placement: i.back.placement, text: i.back.text ?? null } : null,
});

const FIELDS = [
  ["name", "Full name", "text", "name"],
  ["phone", "Mobile number", "tel", "tel"],
  ["line1", "House no., street, area", "text", "address-line1"],
  ["line2", "Landmark (optional)", "text", "address-line2"],
  ["city", "City", "text", "address-level2"],
  ["state", "State", "text", "address-level1"],
  ["pincode", "PIN code", "text", "postal-code"],
] as const;

export default function CheckoutPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { items, clear } = useShop();
  const [address, setAddress] = useState<Record<string, string>>({});
  const [method, setMethod] = useState<"razorpay" | "cod">("razorpay");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mockOrder, setMockOrder] = useState<{ orderId: string; amount: number } | null>(null);

  const hasCustom = items.some((i) => i.front || i.back);
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const shipping = shippingFor(subtotal);

  const done = (orderId: string) => {
    clear();
    router.push(`/order/${orderId}`);
  };
  const verify = async (body: Record<string, unknown>) => {
    const res = await fetch("/api/checkout/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Payment could not be verified");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/checkout/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: items.map(toLine), address, paymentMethod: method }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not place the order");

      if (data.mode === "cod") return done(data.orderId);
      if (data.mode === "mock") {
        setMockOrder({ orderId: data.orderId, amount: data.amount });
        return setBusy(false);
      }
      if (!(await loadRazorpay()) || !window.Razorpay) throw new Error("Couldn't load the payment window. Check your connection.");
      const rzp = new window.Razorpay({
        key: data.razorpay.key,
        amount: data.razorpay.amount,
        currency: data.razorpay.currency,
        order_id: data.razorpay.orderId,
        name: "just a",
        description: "Your order",
        prefill: data.prefill,
        theme: { color: "#C4B5FD" },
        modal: { ondismiss: () => { setBusy(false); setError("Payment was cancelled. Your bag is still here — try again when you're ready."); } },
        handler: async (r: RazorpayResponse) => {
          try {
            await verify({ orderId: data.orderId, ...r });
            done(data.orderId);
          } catch (err) {
            setError(err instanceof Error ? err.message : "Payment could not be verified");
            setBusy(false);
          }
        },
      });
      rzp.on("payment.failed", () => setError("Payment failed. No money was taken — please try again."));
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setBusy(false);
    }
  };

  if (!hydrated) return <div className="min-h-[60vh]" />;
  if (!items.length)
    return (
      <section className="mx-auto max-w-xl px-5 py-24 text-center">
        <p className="text-lg">Your bag is empty.</p>
        <Link href="/shop" className="btn mt-5">Shop the drop</Link>
      </section>
    );

  return (
    <section className="mx-auto max-w-[1320px] px-4 pb-28 pt-8 sm:px-10">
      <p className="text-xs tracking-wider text-subtle"><Link href="/cart">BAG</Link> — <b className="text-paper">ADDRESS & PAYMENT</b></p>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">Checkout</h1>
      <form onSubmit={submit} className="mt-7 flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
          <fieldset className="glass rounded-[28px] p-6">
            <legend className="sr-only">Delivery address</legend>
            <h2 className="mb-4 font-display text-xl font-bold">1. Delivery address</h2>
            <div className="grid gap-3.5 sm:grid-cols-2">
              {FIELDS.map(([key, label, type, auto]) => (
                <label key={key} className={`text-[13px] font-semibold ${key === "line1" || key === "line2" ? "sm:col-span-2" : ""}`}>
                  {label}
                  <input type={type} autoComplete={auto} required={key !== "line2"} value={address[key] ?? ""} onChange={(e) => setAddress((a) => ({ ...a, [key]: e.target.value }))} className="glass-input mt-1.5" />
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="glass rounded-[28px] p-6">
            <legend className="sr-only">Payment method</legend>
            <h2 className="mb-4 font-display text-xl font-bold">2. Payment</h2>
            <div className="flex flex-col gap-2.5">
              <label className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 ${method === "razorpay" ? "border-pink-300 bg-white/10" : "border-white/15"}`}>
                <input type="radio" name="pay" checked={method === "razorpay"} onChange={() => setMethod("razorpay")} className="accent-pink-300" />
                <span className="flex-1"><b>Pay online</b><span className="block text-xs text-muted">UPI (GPay, PhonePe, Paytm), cards, net banking, wallets</span></span>
              </label>
              <label className={`flex items-center gap-3 rounded-2xl border p-4 ${hasCustom ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${method === "cod" ? "border-pink-300 bg-white/10" : "border-white/15"}`}>
                <input type="radio" name="pay" disabled={hasCustom} checked={method === "cod"} onChange={() => setMethod("cod")} className="accent-pink-300" />
                <span className="flex-1"><b>Cash on delivery</b><span className="block text-xs text-muted">{hasCustom ? "Not available for custom-printed pieces" : "Pay when it arrives"}</span></span>
              </label>
            </div>
          </fieldset>
        </div>

        <aside className="glass min-w-0 flex-[1_1_360px] rounded-[28px] p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-xl font-bold">Your order</h2>
          <ul className="mt-4 divide-y divide-white/10">
            {items.map((i) => (
              <li key={i.key} className="flex items-center gap-3 py-3">
                <GarmentPreview fit={i.fit} colorHex={i.colorHex} print={i.front ?? null} className="w-14 flex-none" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="truncate font-semibold">{i.name}</p>
                  <p className="text-subtle">{i.colorName} · {i.size} · ×{i.qty}{i.front || i.back ? " · custom" : ""}</p>
                </div>
                <span className="text-sm">{formatPrice(i.unitPrice * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 space-y-1.5 border-t border-white/15 pt-4 text-[15px]">
            <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted">Shipping</span><span>{shipping ? formatPrice(shipping) : "Free"}</span></div>
            <div className="flex justify-between pt-2 text-lg font-bold"><span>To pay</span><span>{formatPrice(subtotal + shipping)}</span></div>
          </div>
          {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/50 bg-red-400/15 p-3 text-sm">{error}</p>}
          <button type="submit" disabled={busy} className="btn-gradient mt-5 w-full">
            {busy ? "Please wait…" : method === "cod" ? "Place order" : `Pay ${formatPrice(subtotal + shipping)} securely`}
          </button>
          <p className="mt-3 text-center text-xs text-subtle">Payments secured by Razorpay</p>
        </aside>
      </form>

      {mockOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="mock-title">
          <div className="glass w-full max-w-md rounded-[28px] !bg-[rgba(24,24,38,.95)] p-6">
            <h2 id="mock-title" className="font-display text-xl font-bold">Test payment</h2>
            <p className="mt-2 text-sm text-muted">Razorpay keys aren&apos;t set, so this is a pretend payment for testing. Add your keys in <code>.env</code> to take real payments.</p>
            <p className="mt-4 text-2xl font-bold">{formatPrice(mockOrder.amount)}</p>
            <div className="mt-5 flex gap-3">
              <button onClick={() => { setMockOrder(null); setError("Payment was cancelled."); }} className="btn-glass flex-1">Cancel</button>
              <button
                onClick={async () => {
                  setBusy(true);
                  try { await verify({ orderId: mockOrder.orderId, mock: true }); done(mockOrder.orderId); }
                  catch (err) { setError(err instanceof Error ? err.message : "Failed"); setBusy(false); setMockOrder(null); }
                }}
                className="btn-gradient flex-1"
              >
                Pay (test)
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
