"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Heart,
  LogOut,
  MapPin,
  Package,
  RefreshCw,
  Ruler,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { accountService } from "@/services/account.service";
import { ordersService } from "@/services/orders.service";
import type {
  AccountNotification,
  BodyMeasurements,
  CustomerAddress,
  LoyaltyTransaction,
  OrderRecord,
  ReturnRequestRecord,
} from "@/types/api";
import { cn, formatCurrency, formatDate } from "@/utils/format";

type AccountTab =
  | "overview"
  | "profile"
  | "addresses"
  | "orders"
  | "returns"
  | "measurements"
  | "loyalty"
  | "notifications";

export default function AccountDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, isPreviewAuth, logout, updateLocalUser } =
    useAuth();
  const { wishlistIds } = useWishlist();
  const { notify } = useToast();

  const [tab, setTab] = useState<AccountTab>("overview");
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [returnsList, setReturnsList] = useState<ReturnRequestRecord[]>([]);
  const [measurements, setMeasurements] = useState<BodyMeasurements>({
    height: 178,
    weight: 74,
    chest: 99,
    waist: 82,
    hip: 98,
    shoulder: 46,
  });
  const [loyalty, setLoyalty] = useState<{
    balance: number;
    tier: string;
    nextTierPoints: number;
    history: LoyaltyTransaction[];
  } | null>(null);
  const [notifications, setNotifications] = useState<AccountNotification[]>([]);

  const [profileDraft, setProfileDraft] = useState({
    firstName: "",
    lastName: "",
    phone: "",
  });
  const [newAddress, setNewAddress] = useState({
    label: "",
    fullName: "",
    phone: "",
    line1: "",
    city: "",
    state: "",
    pincode: "",
  });

  useEffect(() => {
    if (!user) return;
    setProfileDraft({
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone || "",
    });
    Promise.all([
      accountService.getAddresses(),
      ordersService.getOrders(),
      ordersService.getReturns(),
      accountService.getMeasurements(),
      accountService.getLoyalty(),
      accountService.getNotifications(),
    ])
      .then(([a, o, r, m, l, n]) => {
        setAddresses(a.data || []);
        setOrders(o.data || []);
        setReturnsList(r.data || []);
        if (m.data) setMeasurements(m.data);
        setLoyalty(l.data);
        setNotifications(n.data || []);
      })
      .catch(() => {});
  }, [user]);

  if (isLoading) {
    return (
      <div className="wf-container py-24 text-center text-xs text-[#6b6862]">
        Loading your account...
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="wf-container py-24 text-center max-w-md mx-auto">
        <p className="wf-kicker text-[#6b6862]">Member Portal</p>
        <Headline as="h1" text="Sign in to your account" className="text-3xl font-medium mt-2" />
        <p className="text-xs text-[#6b6862] mt-2 leading-relaxed">
          Manage orders, saved AI Fit measurements, addresses, returns, and Quiet Points rewards.
        </p>
        <div className="mt-7 flex gap-3 justify-center">
          <Link href="/login?next=/account">
            <Button>Sign In</Button>
          </Link>
          <Link href="/register">
            <Button variant="outline">Register</Button>
          </Link>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await accountService.updateProfile(profileDraft);
    updateLocalUser(res.data);
    notify("Profile updated.", "success");
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddress.label || !newAddress.line1 || !newAddress.city) return;
    const res = await accountService.createAddress({
      ...newAddress,
      country: "India",
      isDefault: addresses.length === 0,
    });
    setAddresses((prev) => [...prev, res.data]);
    setNewAddress({
      label: "",
      fullName: "",
      phone: "",
      line1: "",
      city: "",
      state: "",
      pincode: "",
    });
    notify("Address saved.", "success");
  };

  const handleDeleteAddress = async (id: string) => {
    await accountService.deleteAddress(id);
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    notify("Address removed.");
  };

  const handleSaveMeasurements = async (e: React.FormEvent) => {
    e.preventDefault();
    await accountService.saveMeasurements(measurements);
    notify("Body measurements updated.", "success");
  };

  const handleMarkRead = async (id: string) => {
    await accountService.markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  };

  const navItems: {
    id: AccountTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: "overview", label: "Dashboard", icon: Sparkles },
    { id: "orders", label: "Orders", icon: Package },
    { id: "returns", label: "Returns & Exchanges", icon: RefreshCw },
    { id: "profile", label: "Profile", icon: User },
    { id: "addresses", label: "Addresses", icon: MapPin },
    { id: "measurements", label: "Body Measurements", icon: Ruler },
    { id: "loyalty", label: "Membership & Points", icon: Sparkles },
    { id: "notifications", label: "Notifications", icon: Bell, badge: unreadCount },
  ];

  return (
    <div className="wf-container py-10 lg:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#e5e2dc] mb-8">
        <div>
          <p className="wf-kicker text-[#6b6862]">
            {user.tier} Member · Since {formatDate(user.memberSince)}
          </p>
          <Headline
            as="h1"
            text={`Welcome, ${user.firstName}`}
            className="text-3xl font-medium tracking-tight mt-1"
          />
          {isPreviewAuth && (
            <p className="text-[11px] text-[#9e6b34] mt-1">
              Local preview session — connect Express API at localhost:5000 for MySQL persistence.
            </p>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={async () => {
            await logout();
            router.push("/");
          }}
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "w-full flex items-center justify-between px-4 py-3 text-xs font-medium transition-colors cursor-pointer",
                  tab === item.id
                    ? "bg-[#111111] text-white"
                    : "text-[#4a4844] hover:bg-[#f7f6f3]",
                )}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                {item.badge ? (
                  <span className="px-1.5 py-0.5 text-[9.5px] rounded-full bg-[#8f3932] text-white">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
          <Link
            href="/wishlist"
            className="w-full flex items-center justify-between px-4 py-3 text-xs font-medium text-[#4a4844] hover:bg-[#f7f6f3]"
          >
            <span className="inline-flex items-center gap-2.5">
              <Heart className="w-4 h-4" />
              Wishlist
            </span>
            <span className="text-[11px] text-[#99958e]">{wishlistIds.length}</span>
          </Link>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9">
          {tab === "overview" && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="border border-[#e5e2dc] bg-[#f7f6f3] p-6">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#6b6862]">
                    Membership Tier
                  </p>
                  <p className="text-2xl font-medium mt-1">{user.tier}</p>
                </div>
                <div className="border border-[#e5e2dc] bg-[#f7f6f3] p-6">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#6b6862]">
                    Quiet Points
                  </p>
                  <p className="text-2xl font-medium mt-1">
                    {(loyalty?.balance ?? user.loyaltyPoints).toLocaleString()}
                  </p>
                </div>
                <div className="border border-[#e5e2dc] bg-[#f7f6f3] p-6">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#6b6862]">
                    Orders Placed
                  </p>
                  <p className="text-2xl font-medium mt-1">{orders.length}</p>
                </div>
              </div>

              <div className="border border-[#e5e2dc] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">
                    Recent Order Activity
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab("orders")}
                    className="text-[11px] underline cursor-pointer"
                  >
                    View all
                  </button>
                </div>
                {orders[0] ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs pt-2 border-t border-[#eeece7]">
                    <div>
                      <p className="font-semibold text-[#111111]">
                        {orders[0].orderNumber}
                      </p>
                      <p className="text-[#6b6862] mt-0.5">
                        {formatDate(orders[0].createdAt)} · {orders[0].items.length} item(s) · {orders[0].status}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-medium">
                        {formatCurrency(orders[0].total)}
                      </span>
                      <Link href={`/order-tracking?order=${orders[0].orderNumber}`}>
                        <Button size="sm" variant="outline">
                          Track
                        </Button>
                      </Link>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#6b6862]">No orders yet.</p>
                )}
              </div>
            </div>
          )}

          {tab === "profile" && (
            <form
              onSubmit={handleSaveProfile}
              className="border border-[#e5e2dc] p-6 sm:p-8 space-y-5 max-w-xl text-xs"
            >
              <h2 className="text-base font-medium">Profile Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] mb-1.5">
                    First Name
                  </label>
                  <input
                    value={profileDraft.firstName}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, firstName: e.target.value }))
                    }
                    className="w-full h-11 px-3 border border-[#e5e2dc]"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] mb-1.5">
                    Last Name
                  </label>
                  <input
                    value={profileDraft.lastName}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, lastName: e.target.value }))
                    }
                    className="w-full h-11 px-3 border border-[#e5e2dc]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] mb-1.5">
                  Email (Read Only)
                </label>
                <input
                  value={user.email}
                  readOnly
                  className="w-full h-11 px-3 border border-[#e5e2dc] bg-[#f7f6f3] text-[#6b6862]"
                />
              </div>
              <div>
                <label className="block text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] mb-1.5">
                  Phone
                </label>
                <input
                  value={profileDraft.phone}
                  onChange={(e) =>
                    setProfileDraft((p) => ({ ...p, phone: e.target.value }))
                  }
                  className="w-full h-11 px-3 border border-[#e5e2dc]"
                />
              </div>
              <Button type="submit">Save Changes</Button>
            </form>
          )}

          {tab === "addresses" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div key={addr.id} className="border border-[#e5e2dc] p-5 text-xs space-y-1.5 relative">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold uppercase tracking-[0.12em] text-[10.5px]">
                        {addr.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleDeleteAddress(addr.id)}
                        className="text-[#99958e] hover:text-[#8f3932] cursor-pointer"
                        aria-label="Delete address"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="font-medium text-[#111111]">{addr.fullName}</p>
                    <p className="text-[#4a4844]">{addr.line1}</p>
                    <p className="text-[#4a4844]">
                      {addr.city}, {addr.state} {addr.pincode}
                    </p>
                    <p className="text-[#6b6862]">{addr.phone}</p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddAddress}
                className="border border-[#e5e2dc] bg-[#f7f6f3] p-6 space-y-4 text-xs"
              >
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em]">
                  Add New Address
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    placeholder="Label (e.g. Studio / Home)"
                    value={newAddress.label}
                    onChange={(e) => setNewAddress((a) => ({ ...a, label: e.target.value }))}
                    className="h-10 px-3 bg-white border border-[#e5e2dc]"
                  />
                  <input
                    placeholder="Full Name"
                    value={newAddress.fullName}
                    onChange={(e) => setNewAddress((a) => ({ ...a, fullName: e.target.value }))}
                    className="h-10 px-3 bg-white border border-[#e5e2dc]"
                  />
                  <input
                    placeholder="Street Address"
                    value={newAddress.line1}
                    onChange={(e) => setNewAddress((a) => ({ ...a, line1: e.target.value }))}
                    className="h-10 px-3 bg-white border border-[#e5e2dc] sm:col-span-2"
                  />
                  <input
                    placeholder="City"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress((a) => ({ ...a, city: e.target.value }))}
                    className="h-10 px-3 bg-white border border-[#e5e2dc]"
                  />
                  <input
                    placeholder="State"
                    value={newAddress.state}
                    onChange={(e) => setNewAddress((a) => ({ ...a, state: e.target.value }))}
                    className="h-10 px-3 bg-white border border-[#e5e2dc]"
                  />
                  <input
                    placeholder="Pincode"
                    value={newAddress.pincode}
                    onChange={(e) => setNewAddress((a) => ({ ...a, pincode: e.target.value }))}
                    className="h-10 px-3 bg-white border border-[#e5e2dc]"
                  />
                  <input
                    placeholder="Phone"
                    value={newAddress.phone}
                    onChange={(e) => setNewAddress((a) => ({ ...a, phone: e.target.value }))}
                    className="h-10 px-3 bg-white border border-[#e5e2dc]"
                  />
                </div>
                <Button type="submit" size="sm">
                  Save Address
                </Button>
              </form>
            </div>
          )}

          {tab === "orders" && (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.orderNumber} className="border border-[#e5e2dc] p-6 space-y-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#eeece7]">
                    <div>
                      <p className="font-mono font-semibold text-[#111111]">
                        {order.orderNumber}
                      </p>
                      <p className="text-[#6b6862]">
                        {formatDate(order.createdAt)} · {order.paymentMethod} ({order.paymentStatus})
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 bg-[#f7f6f3] border border-[#e5e2dc] text-[10px] font-semibold uppercase tracking-[0.12em]">
                        {order.status}
                      </span>
                      <span className="font-semibold text-sm">
                        {formatCurrency(order.total)}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex items-center gap-2.5">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-11 aspect-[3/4] object-cover object-top bg-[#f2f0eb]"
                        />
                        <div>
                          <p className="font-medium text-[#111111]">{item.name}</p>
                          <p className="text-[#6b6862]">
                            {item.colourName} · {item.size} × {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2.5 pt-1">
                    <Link href={`/order-tracking?order=${order.orderNumber}`}>
                      <Button size="sm" variant="outline">Track Order</Button>
                    </Link>
                    <Link href={`/returns?order=${order.orderNumber}`}>
                      <Button size="sm" variant="ghost">Request Return / Exchange</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "returns" && (
            <div className="space-y-4">
              {returnsList.map((ret) => (
                <div key={ret.id} className="border border-[#e5e2dc] p-5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#111111]">
                      {ret.type}: {ret.itemName}
                    </p>
                    <p className="text-[#6b6862] mt-0.5">
                      Order {ret.orderNumber} · {ret.reason} · {formatDate(ret.createdAt)}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 bg-[#f7f6f3] border border-[#e5e2dc] text-[10px] font-semibold uppercase tracking-[0.12em]">
                    {ret.status}
                  </span>
                </div>
              ))}
              <Link href="/returns" className="inline-block">
                <Button variant="outline" size="sm">
                  Start New Return / Exchange
                </Button>
              </Link>
            </div>
          )}

          {tab === "measurements" && (
            <form
              onSubmit={handleSaveMeasurements}
              className="border border-[#e5e2dc] p-6 sm:p-8 space-y-5 max-w-xl text-xs"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-medium">Saved Body Measurements (cm)</h2>
                <Link href="/ai-size-assistant" className="text-[11px] underline">
                  Open AI Size Assistant
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {(
                  [
                    ["height", "Height (cm)"],
                    ["weight", "Weight (kg)"],
                    ["shoulder", "Shoulder (cm)"],
                    ["chest", "Chest / Bust (cm)"],
                    ["waist", "Waist (cm)"],
                    ["hip", "Hips (cm)"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-[10.5px] uppercase tracking-[0.12em] text-[#6b6862] mb-1.5">
                      {label}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={measurements[key]}
                      onChange={(e) =>
                        setMeasurements((prev) => ({
                          ...prev,
                          [key]: parseFloat(e.target.value) || 0,
                        }))
                      }
                      className="w-full h-10 px-3 border border-[#e5e2dc]"
                    />
                  </div>
                ))}
              </div>
              <Button type="submit">Update Measurements</Button>
            </form>
          )}

          {tab === "loyalty" && loyalty && (
            <div className="space-y-6">
              <div className="bg-[#111111] text-white p-7 space-y-4">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-white/60">
                      Current Balance
                    </p>
                    <p className="text-4xl font-medium mt-1">
                      {loyalty.balance.toLocaleString()} pts
                    </p>
                  </div>
                  <span className="text-xs uppercase tracking-[0.16em] text-white/80">
                    {loyalty.tier} Tier
                  </span>
                </div>
                <div className="h-[3px] w-full bg-white/20">
                  <div
                    className="h-full bg-white"
                    style={{
                      width: `${Math.min(100, (loyalty.balance / loyalty.nextTierPoints) * 100)}%`,
                    }}
                  />
                </div>
                <p className="text-[11px] text-white/70">
                  {Math.max(0, loyalty.nextTierPoints - loyalty.balance).toLocaleString()} points to Private Archive Tier
                </p>
              </div>

              <div className="border border-[#e5e2dc] divide-y divide-[#eeece7] text-xs">
                {loyalty.history.map((tx) => (
                  <div key={tx.id} className="px-5 py-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-[#111111]">{tx.description}</p>
                      <p className="text-[#99958e]">{formatDate(tx.date)}</p>
                    </div>
                    <span
                      className={cn(
                        "font-semibold",
                        tx.type === "earned" ? "text-[#3f5f46]" : "text-[#8f3932]",
                      )}
                    >
                      {tx.points > 0 ? `+${tx.points}` : tx.points} pts
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "notifications" && (
            <div className="border border-[#e5e2dc] divide-y divide-[#eeece7] text-xs">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={cn(
                    "p-5 flex items-start justify-between gap-4",
                    !n.read && "bg-[#faf9f7]",
                  )}
                >
                  <div>
                    <p className="font-semibold text-[#111111]">{n.title}</p>
                    <p className="text-[#4a4844] mt-1">{n.message}</p>
                    <p className="text-[#99958e] mt-1">{formatDate(n.date)}</p>
                  </div>
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => void handleMarkRead(n.id)}
                      className="text-[10.5px] uppercase tracking-[0.12em] underline cursor-pointer shrink-0"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
