"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCartStore, cartSubtotal, cartDiscount, type CartLine } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { CartLineQuantity } from "@/components/cart/CartLineQuantity";
import { cartStockOf, useStockStore } from "@/lib/store/stock";

type Step = "shipping" | "payment" | "review";

const STEPS: Step[] = ["shipping", "payment", "review"];
const SHIPPING_FLAT_CENTS = 600;
const FREE_SHIPPING_THRESHOLD_CENTS = 5000;

/** What is in the cart and how many, ignoring prices. */
const contentsOf = (lines: CartLine[]) => lines.map((l) => `${l.sku}x${l.quantity}`).join();

export default function CheckoutPage() {
  const lines = useCartStore((s) => s.lines);
  const coupon = useCartStore((s) => s.coupon);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const clearCoupon = useCartStore((s) => s.clearCoupon);
  const clearCart = useCartStore((s) => s.clear);

  const [step, setStep] = useState<Step>("shipping");
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"card" | "paypal">("card");
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState(false);
  // Tied to the cart it was reported for, so editing the cart clears it.
  const [submitError, setSubmitError] = useState<{ message: string; cart: string } | null>(null);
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
  const discount = cartDiscount(lines, coupon);
  const shippingCents =
    subtotal - discount >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHIPPING_FLAT_CENTS;
  const total = subtotal - discount + shippingCents;
  const exceedsStock = useStockStore((s) => lines.some((l) => l.quantity > cartStockOf(s.bySku, l.sku)));
  const refreshStock = useStockStore((s) => s.refresh);

  if (placed) {
    return (
      <Container size="xl" className="py-page text-center">
        <p role="status" className="text-foreground-muted">
          Order placed. Opening your confirmation…
        </p>
      </Container>
    );
  }

  if (lines.length === 0) {
    return (
      <Container size="xl" className="py-page text-center">
        <h1 className="type-section">Your cart is empty</h1>
        <p className="mt-3 text-foreground-muted">
          Add some coffee before heading to checkout.
        </p>
        <Button href="/shop" className="mt-8">
          Shop Coffee
        </Button>
      </Container>
    );
  }

  async function handleCoupon(e: React.FormEvent) {
    e.preventDefault();
    const code = couponInput.trim();
    if (!code) return;
    setCouponError("");
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (res.ok) applyCoupon(data);
      else setCouponError(data.error);
    } catch {
      setCouponError("We couldn't check that code. Please try again.");
    }
  }

  function handleShippingSubmit(e: React.FormEvent) {
    e.preventDefault();
    setShipping((s) => ({
      fullName: s.fullName.trim(),
      email: s.email.trim(),
      line1: s.line1.trim(),
      city: s.city.trim(),
      region: s.region.trim(),
      postalCode: s.postalCode.trim(),
      country: s.country.trim(),
    }));
    setStep("payment");
  }

  async function handlePlaceOrder() {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: lines.map((l) => ({ sku: l.sku, quantity: l.quantity })),
          couponCode: coupon?.code,
          expectedTotalCents: total,
          paymentMethod,
          shippingAddress: shipping,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.reason === "coupon") clearCoupon();
        throw new Error(data.error ?? "Checkout failed");
      }

      sessionStorage.setItem("appollo-last-order", JSON.stringify(data.order));
      setPlaced(true);
      clearCart();
      // A full page load, so the next checkout starts fresh and order history
      // isn't served from the client cache. Replaces this entry so Back doesn't
      // return to a finished checkout.
      window.location.replace(`/checkout/confirmation?order=${data.order.id}`);
    } catch (err) {
      setSubmitError({
        message: err instanceof Error ? err.message : "Something went wrong",
        cart: contentsOf(lines),
      });
      void refreshStock();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Container size="5xl" className="py-page">
      <h1 className="type-section">Checkout</h1>

      <ol className="mt-6 flex gap-6 text-sm">
        {STEPS.map((s, i) => (
          <li
            key={s}
            className={`flex items-center gap-2 ${
              step === s ? "text-foreground" : "text-foreground-muted"
            }`}
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs ${
                STEPS.indexOf(step) > i
                  ? "border-primary bg-primary text-primary-foreground"
                  : step === s
                    ? "border-primary"
                    : "border-border"
              }`}
            >
              {STEPS.indexOf(step) > i ? <Check size={12} /> : i + 1}
            </span>
            <span className="capitalize">{s}</span>
          </li>
        ))}
      </ol>

      <div className="mt-10 grid gap-12 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          {step === "shipping" && (
            <form onSubmit={handleShippingSubmit} className="space-y-4">
              <h2 className="font-display text-xl">Shipping Information</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Full name"
                  value={shipping.fullName}
                  maxLength={100}
                  onChange={(e) => setShipping((s) => ({ ...s, fullName: e.target.value }))}
                  required
                />
                <Field
                  label="Email"
                  type="email"
                  value={shipping.email}
                  onChange={(e) => setShipping((s) => ({ ...s, email: e.target.value }))}
                  required
                />
              </div>
              <Field
                label="Address"
                value={shipping.line1}
                maxLength={200}
                onChange={(e) => setShipping((s) => ({ ...s, line1: e.target.value }))}
                required
              />
              <div className="grid gap-4 sm:grid-cols-3">
                <Field
                  label="City"
                  value={shipping.city}
                  maxLength={100}
                  onChange={(e) => setShipping((s) => ({ ...s, city: e.target.value }))}
                  required
                />
                <Field
                  label="State / Region"
                  value={shipping.region}
                  maxLength={100}
                  onChange={(e) => setShipping((s) => ({ ...s, region: e.target.value }))}
                />
                <Field
                  label="Postal code"
                  value={shipping.postalCode}
                  maxLength={20}
                  onChange={(e) => setShipping((s) => ({ ...s, postalCode: e.target.value }))}
                  required
                />
              </div>
              <Field
                label="Country"
                value={shipping.country}
                maxLength={60}
                onChange={(e) => setShipping((s) => ({ ...s, country: e.target.value }))}
                required
              />
              <Button type="submit" className="mt-4">
                Continue to Payment
              </Button>
            </form>
          )}

          {step === "payment" && (
            <div className="space-y-6">
              <h2 className="font-display text-xl">Payment</h2>
              <p className="flex items-center gap-2 text-sm text-foreground-muted">
                <Lock size={14} /> Sandbox mode — no real charge will be made.
              </p>
              <div className="space-y-3">
                {(["card", "paypal"] as const).map((method) => (
                  <label
                    key={method}
                    className={`flex cursor-pointer items-center gap-3 border p-4 ${
                      paymentMethod === method ? "border-primary" : "border-border"
                    }`}
                  >
                    <input
                      type="radio"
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
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Card number" value="4242 4242 4242 4242" disabled />
                  <Field label="Expiry" value="12/30" disabled />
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
              <h2 className="font-display text-xl">Review &amp; Place Order</h2>
              <Card padding="sm" className="text-sm">
                <p className="font-semibold">{shipping.fullName}</p>
                <p className="text-foreground-muted">
                  {shipping.line1}, {shipping.city}, {shipping.region} {shipping.postalCode},{" "}
                  {shipping.country}
                </p>
                <p className="text-foreground-muted">{shipping.email}</p>
              </Card>
              <Card padding="sm" className="text-sm">
                Paying with{" "}
                <span className="font-semibold capitalize">{paymentMethod}</span>
              </Card>
              {submitError?.cart === contentsOf(lines) && (
                <p role="alert" className="text-sm text-danger">
                  {submitError.message}
                </p>
              )}
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep("payment")}>
                  Back
                </Button>
                <Button onClick={handlePlaceOrder} disabled={submitting || exceedsStock}>
                  {submitting ? "Placing Order…" : `Place Order · ${formatPrice(total)}`}
                </Button>
              </div>
            </div>
          )}
        </div>

        <Card as="aside" className="min-w-0">
          <h2 className="font-display text-lg">Order Summary</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {lines.map((l) => (
              <li key={l.sku} className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="mb-2 text-foreground-muted">
                    {l.name} ({l.variantLabel})
                  </p>
                  <CartLineQuantity line={l} />
                </div>
                <span>{formatPrice(l.priceCents * l.quantity)}</span>
              </li>
            ))}
          </ul>

          <form onSubmit={handleCoupon} className="mt-4 flex gap-2">
            <input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Coupon code"
              aria-label="Coupon code"
              className="min-w-0 flex-1 border border-control bg-transparent px-3 py-2 text-sm focus-visible:border-primary"
            />
            <Button type="submit" variant="secondary">
              Apply
            </Button>
          </form>
          {couponError && <p role="alert" className="mt-1 text-xs text-danger">{couponError}</p>}
          {coupon && (
            <p className="mt-1 flex items-center justify-between text-xs text-accent">
              {coupon.code} applied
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
            <div className="flex justify-between font-display text-lg">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <Link href="/shop" className="mt-6 block text-center text-xs text-foreground-muted underline">
            Continue shopping
          </Link>
        </Card>
      </div>
    </Container>
  );
}
