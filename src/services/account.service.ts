import { apiRequestWithAdapter } from "./api-client";
import {
  DEV_SAMPLE_ADDRESSES,
  DEV_SAMPLE_CUSTOMER,
  DEV_SAMPLE_LOYALTY,
  DEV_SAMPLE_MEASUREMENTS,
  DEV_SAMPLE_NOTIFICATIONS,
} from "./dev-adapter";
import type {
  AccountNotification,
  BodyMeasurements,
  CustomerAddress,
  CustomerProfile,
  LoyaltyTransaction,
} from "@/types/api";

export const accountService = {
  login(email: string, password: string) {
    return apiRequestWithAdapter<{ token: string; user: CustomerProfile }>(
      "/auth/login",
      { method: "POST", body: { email, password } },
      () => ({
        token: `wf-preview-token-${Date.now()}`,
        user: { ...DEV_SAMPLE_CUSTOMER, email },
      }),
    );
  },

  register(payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
  }) {
    return apiRequestWithAdapter<{ token: string; user: CustomerProfile }>(
      "/auth/register",
      { method: "POST", body: payload },
      () => ({
        token: `wf-preview-token-${Date.now()}`,
        user: {
          ...DEV_SAMPLE_CUSTOMER,
          firstName: payload.firstName,
          lastName: payload.lastName,
          email: payload.email,
          phone: payload.phone,
          tier: "Founding",
          loyaltyPoints: 500,
        },
      }),
    );
  },

  logout() {
    return apiRequestWithAdapter<{ loggedOut: boolean }>(
      "/auth/logout",
      { method: "POST" },
      () => ({ loggedOut: true }),
    );
  },

  forgotPassword(email: string) {
    return apiRequestWithAdapter<{ sent: boolean; message: string }>(
      "/auth/forgot-password",
      { method: "POST", body: { email } },
      () => ({
        sent: true,
        message:
          "Password reset flow previewed. Connect Express API mail service (/api/auth/forgot-password) to send real emails.",
      }),
    );
  },

  getProfile() {
    return apiRequestWithAdapter<CustomerProfile>(
      "/account/profile",
      { method: "GET" },
      () => DEV_SAMPLE_CUSTOMER,
    );
  },

  updateProfile(patch: Partial<CustomerProfile>) {
    return apiRequestWithAdapter<CustomerProfile>(
      "/account/profile",
      { method: "PATCH", body: patch },
      () => ({ ...DEV_SAMPLE_CUSTOMER, ...patch }),
    );
  },

  getAddresses() {
    return apiRequestWithAdapter<CustomerAddress[]>(
      "/account/addresses",
      { method: "GET" },
      () => DEV_SAMPLE_ADDRESSES,
    );
  },

  createAddress(address: Omit<CustomerAddress, "id">) {
    return apiRequestWithAdapter<CustomerAddress>(
      "/account/addresses",
      { method: "POST", body: address },
      () => ({ ...address, id: `addr-${Date.now()}` }),
    );
  },

  deleteAddress(id: string) {
    return apiRequestWithAdapter<{ deleted: boolean }>(
      `/account/addresses/${encodeURIComponent(id)}`,
      { method: "DELETE" },
      () => ({ deleted: true }),
    );
  },

  getMeasurements() {
    return apiRequestWithAdapter<BodyMeasurements>(
      "/account/measurements",
      { method: "GET" },
      () => DEV_SAMPLE_MEASUREMENTS,
    );
  },

  saveMeasurements(measurements: BodyMeasurements) {
    return apiRequestWithAdapter<BodyMeasurements>(
      "/account/measurements",
      { method: "PUT", body: measurements },
      () => measurements,
    );
  },

  getLoyalty() {
    return apiRequestWithAdapter<{
      balance: number;
      tier: CustomerProfile["tier"];
      nextTierPoints: number;
      history: LoyaltyTransaction[];
    }>(
      "/account/loyalty",
      { method: "GET" },
      () => ({
        balance: DEV_SAMPLE_CUSTOMER.loyaltyPoints,
        tier: DEV_SAMPLE_CUSTOMER.tier,
        nextTierPoints: 5000,
        history: DEV_SAMPLE_LOYALTY,
      }),
    );
  },

  getNotifications() {
    return apiRequestWithAdapter<AccountNotification[]>(
      "/account/notifications",
      { method: "GET" },
      () => DEV_SAMPLE_NOTIFICATIONS,
    );
  },

  markNotificationRead(id: string) {
    return apiRequestWithAdapter<{ read: boolean }>(
      `/account/notifications/${encodeURIComponent(id)}/read`,
      { method: "PATCH" },
      () => ({ read: true }),
    );
  },

  getWishlist() {
    return apiRequestWithAdapter<string[]>(
      "/account/wishlist",
      { method: "GET" },
      () => [],
    );
  },

  addWishlistItem(productId: string) {
    return apiRequestWithAdapter<{ added: boolean }>(
      "/account/wishlist",
      { method: "POST", body: { productId } },
      () => ({ added: true }),
    );
  },

  removeWishlistItem(productId: string) {
    return apiRequestWithAdapter<{ removed: boolean }>(
      `/account/wishlist/${encodeURIComponent(productId)}`,
      { method: "DELETE" },
      () => ({ removed: true }),
    );
  },
};
