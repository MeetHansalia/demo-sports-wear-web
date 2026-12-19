import { apiRequestWithAdapter } from "./api-client";
import {
  DEV_ANNOUNCEMENTS,
  DEV_FAQS,
  DEV_HOMEPAGE,
  DEV_MEGA_MENU,
} from "./dev-adapter";
import type {
  AnnouncementItem,
  FaqItem,
  HomepagePayload,
  MegaMenuItem,
} from "@/types/api";

export const storefrontService = {
  getAnnouncements() {
    return apiRequestWithAdapter<AnnouncementItem[]>(
      "/storefront/announcements",
      { method: "GET" },
      () => DEV_ANNOUNCEMENTS,
    );
  },

  getNavigation() {
    return apiRequestWithAdapter<MegaMenuItem[]>(
      "/storefront/navigation",
      { method: "GET" },
      () => DEV_MEGA_MENU,
    );
  },

  getHomepage() {
    return apiRequestWithAdapter<HomepagePayload>(
      "/storefront/homepage",
      { method: "GET" },
      () => DEV_HOMEPAGE,
    );
  },

  getFaqs() {
    return apiRequestWithAdapter<FaqItem[]>(
      "/storefront/faqs",
      { method: "GET" },
      () => DEV_FAQS,
    );
  },

  subscribeNewsletter(email: string, source = "footer") {
    return apiRequestWithAdapter<{ subscribed: boolean; email: string }>(
      "/storefront/newsletter",
      { method: "POST", body: { email, source } },
      () => ({ subscribed: true, email }),
    );
  },

  joinWaitlist(payload: {
    email: string;
    name?: string;
    interestedCollection?: string;
    productSlug?: string;
  }) {
    return apiRequestWithAdapter<{ registered: boolean; email: string }>(
      "/storefront/waitlist",
      { method: "POST", body: payload },
      () => ({ registered: true, email: payload.email }),
    );
  },

  submitContact(payload: {
    name: string;
    email: string;
    subject: string;
    orderNumber?: string;
    message: string;
  }) {
    return apiRequestWithAdapter<{ ticketId: string; received: boolean }>(
      "/storefront/contact",
      { method: "POST", body: payload },
      () => ({ ticketId: `WF-INQ-${Math.floor(1000 + Math.random() * 9000)}`, received: true }),
    );
  },
};
