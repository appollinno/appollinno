"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { controlClass, Field, FormError } from "@/components/ui/Field";
import { useCartStore, cartSubtotal, cartDiscount, COUPONS } from "@/lib/store/cart";
import { cn, formatPrice } from "@/lib/utils";

type Step = "shipping" | "payment" | "review";

const STEPS: Step[] = ["shipping", "payment", "review"];
/** Progress borrows the roast ramp: it darkens as the order gets closer. */
const STEP_FILL = ["bg-roast-1", "bg-roast-2", "bg-roast-3"];
const SHIPPING_FLAT_CENTS = 600;
const FREE_SHIPPING_THRESHOLD_CENTS = 5000;

export default function CheckoutPage() {
  const router = useRouter();
  const lines = useCartStore((s) => s.lines);
  const couponCode = useCartStore((s) => s.couponCode);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const clearCoupon = useCartStore((s) => s.clearCoupon);
  const clearCart = useCartStore((s) => s.clear);

  const [step, setStep] = useState<Step>("shipping");
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"card" | "paypal">("card");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [shipping, setShipping] = useState({
    fullName: "",
    email: "",
    line1: "",
    city: "",
    region: "",
    postalCode: "",
    country: "United States",
  });

  const subtotal = cartSubtotal(lines);
  const discount = cartDiscount(lines, couponCode);
  const shippingCents =
    subtotal - discount >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHIPPING_FLAT_CENTS;
  const total = subtotal - discount + shippingCents;

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex min-h-[80vh] max-w-7xl flex-col items-start justify-center px-5 py-28 md:px-8">
        <h1 className="font-display text-5xl leading-none tracking-tight-display md:text-8xl">Your cart is empty</h1>
        <p className="mt-6 text-lg text-foreground-muted">
          Add some coffee before heading to checkout.
        </p>
        <Button href="/shop" className="mt-8">
          Shop Coffee
        </Button>
      </div>
    );
  }

  function handleCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    if (!COUPONS[code]) {
      setCouponError("That code isn't valid.");
      return;
    }
    applyCoupon(code);
    setCouponError("");
  }

  function handleShippingSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStep("payment");
  }

  async function handlePlaceOrder() {
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: lines.map((l) => ({
            name: l.name,
            variantLabel: l.variantLabel,
            priceCents: l.priceCents,
            quantity: l.quantity,
          })),
          couponCode,
          paymentMethod,
          shippingAddress: shipping,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed");

      sessionStorage.setItem("appollo-last-order", JSON.stringify(data.order));
      clearCart();
      router.push(`/checkout/confirmation?order=${data.order.id}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pb-28 pt-28 md:px-8 md:pt-36">
      <h1 className="font-display text-5xl leading-none tracking-tight-display md:text-7xl">Checkout</h1>

      <ol className="mt-10 grid grid-cols-3 gap-1 md:gap-2">
        {STEPS.map((s, i) => {
          const reached = STEPS.indexOf(step) >= i;
          return (
            <li key={s} aria-current={step === s ? "step" : undefined}>
              <span
                aria-hidden="true"
                className={cn(
                  "block h-2 transition-colors duration-300",
                  reached ? STEP_FILL[i] : "bg-border"
                )}
              />
              <span
                className={cn(
                  "mt-3 block text-sm capitalize md:text-base",
                  step === s ? "font-semibold text-foreground" : "text-foreground-muted"
                )}
              >
                {s}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-12 grid gap-14 md:mt-16 lg:grid-cols-[1.5fr_1fr]">
        <div>
          {step === "shipping" && (
            <form onSubmit={handleShippingSubmit} className="space-y-5">
              <h2 className="font-display text-3xl tracking-tight-display">Shipping Information</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Full name"
                  autoComplete="name"
                  value={shipping.fullName}
                  onChange={(v) => setShipping((s) => ({ ...s, fullName: v }))}
                  required
                />
                <Field
                  label="Email"
                  type="email"
                  autoComplete="email"
                  value={shipping.email}
                  onChange={(v) => setShipping((s) => ({ ...s, email: v }))}
                  required
                />
              </div>
              <Field
                label="Address"
                  autoComplete="street-address"
                value={shipping.line1}
                onChange={(v) => setShipping((s) => ({ ...s, line1: v }))}
                required
              />
              <div className="grid gap-5 sm:grid-cols-3">
                <Field
                  label="City"
                  autoComplete="address-level2"
                  value={shipping.city}
                  onChange={(v) => setShipping((s) => ({ ...s, city: v }))}
                  required
                />
                <Field
                  label="State / Region"
                  autoComplete="address-level1"
                  value={shipping.region}
                  onChange={(v) => setShipping((s) => ({ ...s, region: v }))}
                />
                <Field
                  label="Postal code"
                  autoComplete="postal-code"
                  value={shipping.postalCode}
                  onChange={(v) => setShipping((s) => ({ ...s, postalCode: v }))}
                  required
                />
              </div>
              <Field
                label="Country"
                  autoComplete="country-name"
                value={shipping.country}
                onChange={(v) => setShipping((s) => ({ ...s, country: v }))}
                required
              />
              <Button type="submit" className="mt-4">
                Continue to Payment
              </Button>
            </form>
          )}

          {step === "payment" && (
            <div className="space-y-6">
              <h2 className="font-display text-3xl tracking-tight-display">Payment</h2>
              <p className="flex items-center gap-2 text-sm text-foreground-muted">
                <Lock size={14} /> Sandbox mode — no real charge will be made.
              </p>
              <div className="space-y-3">
                {(["card", "paypal"] as const).map((method) => (
                  <label
                    key={method}
                    className={`flex cursor-pointer items-center min-h-14 gap-3 border px-4 ${
                      paymentMethod === method ? "border-primary ring-1 ring-primary" : "border-foreground/60"
                    }`}
                  >
                    <input
                      type="radio"
                      className="h-4 w-4 accent-primary"
                      name="payment"
                      checked={paymentMethod === method}
                      onChange={() => setPaymentMethod(method)}
                    />
                    <span className="text-sm font-medium capitalize">
                      {method === "card" ? "Credit / Debit Card" : "PayPal"}
                    </span>
                  </label>
                ))}
              </div>
              {paymentMethod === "card" && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Card number" value="4242 4242 4242 4242" onChange={() => {}} disabled />
                  <Field label="Expiry" value="12/30" onChange={() => {}} disabled />
                </div>
              )}
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep("shipping")}>
                  Back
                </Button>
                <Button onClick={() => setStep("review")}>Review Order</Button>
              </div>
            </div>
          )}

          {step === "review" && (
            <div className="space-y-6">
              <h2 className="font-display text-3xl tracking-tight-display">Review &amp; Place Order</h2>
              <div className="border-t border-border pt-4">
                <p className="font-semibold">{shipping.fullName}</p>
                <p className="text-foreground-muted">
                  {shipping.line1}, {shipping.city}, {shipping.region} {shipping.postalCode},{" "}
                  {shipping.country}
                </p>
                <p className="text-foreground-muted">{shipping.email}</p>
              </div>
              <div className="border-t border-border pt-4">
                Paying with{" "}
                <span className="font-semibold capitalize">{paymentMethod}</span>
              </div>
              {submitError && <FormError>{submitError}</FormError>}
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep("payment")}>
                  Back
                </Button>
                <Button onClick={handlePlaceOrder} disabled={submitting}>
                  {submitting ? "Placing Order…" : `Place Order · ${formatPrice(total)}`}
                </Button>
              </div>
            </div>
          )}
        </div>

        <aside className="self-start bg-surface p-6 md:p-8 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl tracking-tight-display">Order Summary</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {lines.map((l) => (
              <li key={l.variantId} className="flex justify-between gap-6">
                <span className="text-foreground-muted">
                  {l.name} ({l.variantLabel}) × {l.quantity}
                </span>
                <span>{formatPrice(l.priceCents * l.quantity)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex gap-2">
            <input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Coupon code"
              aria-label="Coupon code"
              className={cn(controlClass, "min-w-0 flex-1")}
            />
            <Button type="button" variant="secondary" onClick={handleCoupon}>
              Apply
            </Button>
          </div>
          {couponError && <FormError>{couponError}</FormError>}
          {couponCode && (
            <p className="mt-1 flex items-center justify-between text-xs text-accent">
              {couponCode} applied
              <button type="button" onClick={clearCoupon} className="underline">
                Remove
              </button>
            </p>
          )}

          <div className="mt-6 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-foreground-muted">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-accent">
                <span>Discount</span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-foreground-muted">Shipping</span>
              <span>{shippingCents === 0 ? "Free" : formatPrice(shippingCents)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-4 font-display text-2xl">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <Link href="/shop" className="mt-6 block text-sm text-foreground-muted underline underline-offset-4">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
