"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Check,
  CreditCard,
  Info,
  Landmark,
  Lock,
  Smartphone,
  Truck,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/contexts/ToastContext";
import {
  ordersService,
  type ShippingRateOption,
} from "@/services/orders.service";
import type { OrderRecord } from "@/types/api";
import { cn, formatCurrency } from "@/utils/format";

const checkoutSchema = z.object({
  firstName: z.string().min(2, "First name required"),
  lastName: z.string().min(2, "Last name required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(8, "Valid phone required"),
  line1: z.string().min(5, "Street address required"),
  line2: z.string().optional(),
  city: z.string().min(2, "City required"),
  state: z.string().min(2, "State required"),
  pincode: z.string().min(4, "Postal code required"),
  country: z.string().min(2),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

const STEPS = [
  "Customer",
  "Shipping",
  "Delivery",
  "Payment",
  "Review",
];

const PAYMENT_METHODS: {
  id: OrderRecord["paymentMethod"];
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "RAZORPAY", label: "Razorpay (Integration Ready)", subtitle: "Simulated checkout gateway — no live charge", icon: Lock },
  { id: "UPI", label: "UPI", subtitle: "GPay, PhonePe, Paytm (simulated demo flow)", icon: Smartphone },
  { id: "CARD", label: "Credit / Debit Card", subtitle: "Demo mode only — card inputs intentionally disabled", icon: CreditCard },
  { id: "NETBANKING", label: "Net Banking", subtitle: "Major Indian banks (simulated confirmation)", icon: Landmark },
  { id: "WALLET", label: "Wallets", subtitle: "Paytm / Amazon Pay (simulated demo)", icon: Wallet },
  { id: "COD", label: "Cash on Delivery", subtitle: "Pay in cash or UPI upon delivery", icon: Truck },
];

export function CheckoutView() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { cart, clearCart } = useCart();
  const { notify } = useToast();

  const [step, setStep] = useState(0);
  const [checkoutMode, setCheckoutMode] = useState<"guest" | "account">(
    isAuthenticated ? "account" : "guest",
  );
  const [shippingRates, setShippingRates] = useState<ShippingRateOption[]>([]);
  const [deliveryId, setDeliveryId] = useState("standard");
  const [paymentMethod, setPaymentMethod] =
    useState<OrderRecord["paymentMethod"]>("UPI");
  const [upiHandle, setUpiHandle] = useState("demo@upi");
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    getValues,
    trigger,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phone: user?.phone || "",
      line1: "",
      line2: "",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400050",
      country: "India",
    },
  });

  useEffect(() => {
    if (user) {
      setCheckoutMode("account");
      setValue("firstName", user.firstName);
      setValue("lastName", user.lastName);
      setValue("email", user.email);
      if (user.phone) setValue("phone", user.phone);
    }
  }, [user, setValue]);

  useEffect(() => {
    ordersService
      .getShippingRates(Math.max(0, cart.subtotal - cart.discountAmount))
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setShippingRates(res.data);
          setDeliveryId(res.data[0].id);
        }
      })
      .catch(() => {});
  }, [cart.subtotal, cart.discountAmount]);

  const activeRate =
    shippingRates.find((r) => r.id === deliveryId) ||
    ({
      id: "standard",
      name: "Express Ground Delivery",
      eta: "3–5 business days",
      price: cart.shippingFee,
      description: "",
    } as ShippingRateOption);

  const orderTotal =
    Math.max(0, cart.subtotal - cart.discountAmount) +
    activeRate.price +
    cart.taxAmount;

  const handleNext = async () => {
    if (step === 0) {
      const ok = await trigger(["firstName", "lastName", "email", "phone"]);
      if (!ok) return;
    }
    if (step === 1) {
      const ok = await trigger(["line1", "city", "state", "pincode", "country"]);
      if (!ok) return;
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePlaceOrder = async () => {
    const v = getValues();
    setSubmitting(true);
    try {
      const res = await ordersService.createOrder({
        customer: {
          firstName: v.firstName,
          lastName: v.lastName,
          email: v.email,
          phone: v.phone,
        },
        shippingAddress: {
          fullName: `${v.firstName} ${v.lastName}`,
          phone: v.phone,
          line1: v.line1,
          line2: v.line2,
          city: v.city,
          state: v.state,
          pincode: v.pincode,
          country: v.country,
        },
        deliveryMethodId: activeRate.id,
        deliveryMethodName: `${activeRate.name} (${activeRate.eta})`,
        paymentMethod,
        couponCode: cart.couponCode,
        isGuest: checkoutMode === "guest" && !isAuthenticated,
        items: cart.items,
        subtotal: cart.subtotal,
        discountAmount: cart.discountAmount,
        shippingFee: activeRate.price,
        taxAmount: cart.taxAmount,
        total: orderTotal,
      });

      clearCart();
      notify(
        res.data.persistedToBackend
          ? `Order ${res.data.orderNumber} confirmed!`
          : `Demo preview ${res.data.orderNumber} generated (no backend write).`,
        "success",
      );
      router.push(
        `/order-confirmation?order=${encodeURIComponent(res.data.orderNumber)}`,
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Could not place order.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="wf-container py-24 text-center">
        <h1 className="text-2xl font-medium">Your bag is empty</h1>
        <p className="text-xs text-[#6b6862] mt-2">
          Add items to your shopping bag before proceeding to checkout.
        </p>
        <Link href="/shop" className="inline-block mt-6">
          <Button>Return to Shop</Button>
        </Link>
      </div>
    );
  }

  const values = getValues();

  return (
    <div className="wf-container py-10 lg:py-14">
      <div className="border-b border-[#e5e2dc] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="wf-kicker text-[#6b6862]">Multi-Step Checkout</p>
          <h1 className="text-3xl font-medium tracking-tight mt-1 text-[#f3f4ee]">
            Complete Your Order
          </h1>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[#6b6862]">
          <Lock className="w-3.5 h-3.5" />
          <span>Demo Payment Simulation · No Real Card Data Collected</span>
        </div>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2 sm:gap-4 mb-10 overflow-x-auto pb-2">
        {STEPS.map((label, idx) => {
          const done = idx < step;
          const active = idx === step;
          return (
            <button
              key={label}
              type="button"
              onClick={() => idx < step && setStep(idx)}
              className={cn(
                "flex items-center gap-2 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.14em]",
                done ? "text-[#3f5f46] cursor-pointer" : active ? "text-[#111111]" : "text-[#99958e]",
              )}
            >
              <span
                className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center text-[10px] border",
                  done
                    ? "bg-[#3f5f46] text-white border-[#3f5f46]"
                    : active
                      ? "bg-[#111111] text-white border-[#111111]"
                      : "bg-white border-[#e5e2dc]",
                )}
              >
                {done ? <Check className="w-3 h-3" /> : idx + 1}
              </span>
              <span>{label}</span>
              {idx < STEPS.length - 1 && (
                <span className="w-6 sm:w-10 h-[1px] bg-[#e5e2dc] ml-1" />
              )}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Main Step Area */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Customer Information */}
          {step === 0 && (
            <div className="border border-[#e5e2dc] p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-medium">1. Customer Information</h2>
                {!isAuthenticated && (
                  <div className="inline-flex border border-[#e5e2dc]">
                    <button
                      type="button"
                      onClick={() => setCheckoutMode("guest")}
                      className={cn(
                        "px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] cursor-pointer",
                        checkoutMode === "guest" ? "bg-[#111111] text-white" : "text-[#6b6862]",
                      )}
                    >
                      Guest
                    </button>
                    <Link
                      href="/login?next=/checkout"
                      className="px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#6b6862] hover:text-[#111111]"
                    >
                      Sign In
                    </Link>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] mb-1.5">
                    First Name
                  </label>
                  <input
                    {...register("firstName")}
                    className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
                  />
                  {errors.firstName && (
                    <p className="text-[#8f3932] mt-1">{errors.firstName.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] mb-1.5">
                    Last Name
                  </label>
                  <input
                    {...register("lastName")}
                    className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
                  />
                  {errors.lastName && (
                    <p className="text-[#8f3932] mt-1">{errors.lastName.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    {...register("email")}
                    className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
                  />
                  {errors.email && (
                    <p className="text-[#8f3932] mt-1">{errors.email.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] mb-1.5">
                    Mobile Phone
                  </label>
                  <input
                    type="tel"
                    {...register("phone")}
                    placeholder="+91 98200 00000"
                    className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
                  />
                  {errors.phone && (
                    <p className="text-[#8f3932] mt-1">{errors.phone.message}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Shipping Address */}
          {step === 1 && (
            <div className="border border-[#e5e2dc] p-6 sm:p-8 space-y-5 text-xs">
              <h2 className="text-base font-medium">2. Shipping Address</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] mb-1.5">
                    Street Address
                  </label>
                  <input
                    {...register("line1")}
                    placeholder="House / Flat no., Building, Street"
                    className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
                  />
                  {errors.line1 && (
                    <p className="text-[#8f3932] mt-1">{errors.line1.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] mb-1.5">
                    Apartment / Landmark (Optional)
                  </label>
                  <input
                    {...register("line2")}
                    className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] mb-1.5">
                      City
                    </label>
                    <input
                      {...register("city")}
                      className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] mb-1.5">
                      State
                    </label>
                    <input
                      {...register("state")}
                      className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] mb-1.5">
                      Pincode
                    </label>
                    <input
                      {...register("pincode")}
                      className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Delivery Method */}
          {step === 2 && (
            <div className="border border-[#e5e2dc] p-6 sm:p-8 space-y-4">
              <h2 className="text-base font-medium">3. Delivery Method</h2>
              <div className="space-y-3">
                {shippingRates.map((rate) => (
                  <button
                    key={rate.id}
                    type="button"
                    onClick={() => setDeliveryId(rate.id)}
                    className={cn(
                      "w-full text-left p-4 border transition-colors flex items-center justify-between gap-4 cursor-pointer",
                      deliveryId === rate.id
                        ? "border-[#111111] bg-[#faf9f7]"
                        : "border-[#e5e2dc] hover:border-[#99958e]",
                    )}
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#111111]">
                        {rate.name} · <span className="font-normal text-[#6b6862]">{rate.eta}</span>
                      </p>
                      <p className="text-[11px] text-[#6b6862] mt-0.5">
                        {rate.description}
                      </p>
                    </div>
                    <span className="text-xs font-semibold shrink-0">
                      {rate.price === 0 ? "Free" : formatCurrency(rate.price)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Payment Method */}
          {step === 3 && (
            <div className="border border-[#e5e2dc] p-6 sm:p-8 space-y-4">
              <h2 className="text-base font-medium">4. Payment Method</h2>

              <div className="bg-[#f7f6f3] border border-[#e5e2dc] p-3.5 flex items-start gap-2.5 text-[11px] text-[#4a4844]">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#111111]" />
                <span>
                  Local demonstration mode: payment processing is simulated. Never enter real credit/debit card details here. Razorpay backend signature endpoints are documented in `API_CONTRACT.md`.
                </span>
              </div>

              <div className="space-y-2.5">
                {PAYMENT_METHODS.map((pm) => {
                  const Icon = pm.icon;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={cn(
                        "w-full text-left p-4 border transition-colors flex items-center gap-3.5 cursor-pointer",
                        paymentMethod === pm.id
                          ? "border-[#111111] bg-[#faf9f7]"
                          : "border-[#e5e2dc] hover:border-[#99958e]",
                      )}
                    >
                      <Icon className="w-4 h-4 shrink-0 text-[#111111]" />
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-[#111111]">{pm.label}</p>
                        <p className="text-[11px] text-[#6b6862]">{pm.subtitle}</p>
                      </div>
                      <span
                        className={cn(
                          "w-4 h-4 rounded-full border",
                          paymentMethod === pm.id
                            ? "border-[#111111] bg-[#111111]"
                            : "border-[#cfc9bf]",
                        )}
                      />
                    </button>
                  );
                })}
              </div>

              {paymentMethod === "UPI" && (
                <div className="pt-2 text-xs">
                  <label className="block text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] mb-1.5">
                    Simulated UPI ID
                  </label>
                  <input
                    type="text"
                    value={upiHandle}
                    onChange={(e) => setUpiHandle(e.target.value)}
                    className="w-full h-10 px-3 border border-[#e5e2dc]"
                  />
                </div>
              )}
            </div>
          )}

          {/* Step 5: Review */}
          {step === 4 && (
            <div className="border border-[#e5e2dc] p-6 sm:p-8 space-y-5 text-xs">
              <h2 className="text-base font-medium">5. Order Review</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#f7f6f3] p-4 space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b6862]">
                    Shipping To
                  </p>
                  <p className="font-semibold text-[#111111]">
                    {values.firstName} {values.lastName}
                  </p>
                  <p>{values.line1}</p>
                  {values.line2 && <p>{values.line2}</p>}
                  <p>
                    {values.city}, {values.state} {values.pincode}
                  </p>
                  <p>{values.email} · {values.phone}</p>
                </div>

                <div className="bg-[#f7f6f3] p-4 space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b6862]">
                    Delivery & Payment
                  </p>
                  <p className="font-semibold text-[#111111]">{activeRate.name}</p>
                  <p className="text-[#6b6862]">{activeRate.eta}</p>
                  <p className="pt-2 font-semibold text-[#111111]">
                    Method: {paymentMethod}
                  </p>
                  <p className="text-[#6b6862]">
                    Demo simulation — no real payment charged
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#eeece7] border-t border-[#eeece7]">
                {cart.items.map((i) => (
                  <div key={i.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={i.image}
                        alt={i.name}
                        className="w-12 aspect-[3/4] object-cover object-top bg-[#f2f0eb]"
                      />
                      <div>
                        <p className="font-medium text-[#111111]">{i.name}</p>
                        <p className="text-[#6b6862]">
                          {i.colourName} · {i.size} · Qty {i.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-medium">
                      {formatCurrency(i.unitPrice * i.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step Controls */}
          <div className="flex items-center justify-between gap-4 pt-2">
            {step > 0 ? (
              <Button variant="outline" onClick={() => setStep((s) => s - 1)}>
                Back
              </Button>
            ) : (
              <Link href="/cart" className="text-xs text-[#6b6862] hover:text-[#111111] underline">
                Return to Bag
              </Link>
            )}

            {step < STEPS.length - 1 ? (
              <Button onClick={() => void handleNext()}>Continue</Button>
            ) : (
              <Button
                size="lg"
                loading={submitting}
                onClick={() => void handlePlaceOrder()}
              >
                Place Order — {formatCurrency(orderTotal)}
              </Button>
            )}
          </div>
        </div>

        {/* Summary Sidebar */}
        <aside className="lg:col-span-5">
          <div className="border border-[#e5e2dc] bg-[#f7f6f3] p-6 space-y-5 sticky top-[128px]">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em]">
              Bag Summary ({cart.itemCount})
            </h2>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cart.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-xs">
                  <div className="w-14 aspect-[3/4] bg-[#e8e5df] overflow-hidden shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[#111111] line-clamp-1">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#6b6862]">
                      {item.colourName} / {item.size} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-medium shrink-0">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs text-[#4a4844] pt-4 border-t border-[#e5e2dc]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(cart.subtotal)}</span>
              </div>
              {cart.discountAmount > 0 && (
                <div className="flex justify-between text-[#3f5f46]">
                  <span>Discount ({cart.couponCode})</span>
                  <span>−{formatCurrency(cart.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery</span>
                <span>
                  {activeRate.price === 0 ? "Free" : formatCurrency(activeRate.price)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated GST ({cart.taxRatePercent}%)</span>
                <span>{formatCurrency(cart.taxAmount)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#e5e2dc] text-base font-semibold text-[#111111]">
                <span>Total</span>
                <span>{formatCurrency(orderTotal)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
