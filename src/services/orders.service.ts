import { apiRequestWithAdapter } from "./api-client";
import { DEV_SAMPLE_ORDERS, DEV_SAMPLE_RETURNS } from "./dev-adapter";
import type {
  CartItem,
  CustomerAddress,
  GarmentSize,
  OrderRecord,
  ReturnRequestRecord,
} from "@/types/api";

export interface ShippingRateOption {
  id: string;
  name: string;
  eta: string;
  price: number;
  description: string;
}

export interface CreateOrderPayload {
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  shippingAddress: Omit<CustomerAddress, "id" | "isDefault" | "label">;
  deliveryMethodId: string;
  deliveryMethodName: string;
  paymentMethod: OrderRecord["paymentMethod"];
  couponCode?: string | null;
  isGuest: boolean;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  taxAmount: number;
  total: number;
}

const DEMO_ORDERS_KEY = "wf_demo_orders_preview";

function readLocalDemoOrders(): OrderRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DEMO_ORDERS_KEY);
    return raw ? (JSON.parse(raw) as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

function saveLocalDemoOrder(order: OrderRecord) {
  if (typeof window === "undefined") return;
  try {
    const existing = readLocalDemoOrders();
    window.localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify([order, ...existing].slice(0, 15)));
  } catch {
    // Ignore storage issues
  }
}

export const ordersService = {
  getShippingRates(subtotal: number, pincode?: string) {
    return apiRequestWithAdapter<ShippingRateOption[]>(
      "/checkout/shipping-rates",
      { method: "POST", body: { subtotal, pincode, country: "India" } },
      () => [
        {
          id: "standard",
          name: "Express Ground Delivery",
          eta: "3–5 business days",
          price: subtotal >= 3999 ? 0 : 199,
          description:
            subtotal >= 3999
              ? "Complimentary shipping unlocked above ₹3,999"
              : "Flat rate across major Indian pincodes",
        },
        {
          id: "priority",
          name: "Priority Air Courier",
          eta: "1–2 business days",
          price: 349,
          description: "Dispatched same day before 2:00 PM IST",
        },
        {
          id: "studio-pickup",
          name: "Mumbai Flagship Pickup",
          eta: "Ready in 4 hours",
          price: 0,
          description: "Complimentary garment bag & private fitting room",
        },
      ],
    );
  },

  createOrder(payload: CreateOrderPayload) {
    return apiRequestWithAdapter<OrderRecord>(
      "/orders",
      { method: "POST", body: payload },
      () => {
        const num = `WF-DEMO-${Math.floor(100000 + Math.random() * 900000)}`;
        const delivery = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000)
          .toISOString()
          .slice(0, 10);
        const order: OrderRecord = {
          orderNumber: num,
          createdAt: new Date().toISOString(),
          status: "Preview Only",
          paymentMethod: payload.paymentMethod,
          paymentStatus: "Demo Simulated",
          items: payload.items.map((i) => ({
            productId: i.productId,
            productSlug: i.productSlug,
            name: i.name,
            image: i.image,
            colourName: i.colourName,
            size: i.size,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
          })),
          subtotal: payload.subtotal,
          discountAmount: payload.discountAmount,
          shippingFee: payload.shippingFee,
          taxAmount: payload.taxAmount,
          total: payload.total,
          shippingAddress: payload.shippingAddress,
          deliveryMethodName: payload.deliveryMethodName,
          estimatedDelivery: delivery,
          timeline: [
            {
              label: "Demo Order Preview Created",
              description: "Express API offline — no live payment charged or MySQL record written.",
              timestamp: "Just now",
              completed: true,
            },
            {
              label: "Awaiting Backend Connection",
              description: "Connect localhost:5000/api to persist orders and trigger Razorpay/COD fulfillment.",
              timestamp: "Pending",
              completed: false,
            },
          ],
          persistedToBackend: false,
        };
        saveLocalDemoOrder(order);
        return order;
      },
    );
  },

  getOrders() {
    return apiRequestWithAdapter<OrderRecord[]>(
      "/orders",
      { method: "GET" },
      () => [...readLocalDemoOrders(), ...DEV_SAMPLE_ORDERS],
    );
  },

  getOrderByNumber(orderNumber: string, email?: string) {
    return apiRequestWithAdapter<OrderRecord | null>(
      `/orders/${encodeURIComponent(orderNumber)}`,
      { method: "GET", query: { email } },
      () => {
        const all = [...readLocalDemoOrders(), ...DEV_SAMPLE_ORDERS];
        return (
          all.find((o) => o.orderNumber.toLowerCase() === orderNumber.toLowerCase()) ||
          null
        );
      },
    );
  },

  trackOrder(orderNumber: string, email?: string) {
    return apiRequestWithAdapter<OrderRecord | null>(
      "/orders/track",
      { method: "GET", query: { orderNumber, email } },
      () => {
        const all = [...readLocalDemoOrders(), ...DEV_SAMPLE_ORDERS];
        return (
          all.find((o) => o.orderNumber.toLowerCase() === orderNumber.toLowerCase()) ||
          null
        );
      },
    );
  },

  getReturns() {
    return apiRequestWithAdapter<ReturnRequestRecord[]>(
      "/account/returns",
      { method: "GET" },
      () => DEV_SAMPLE_RETURNS,
    );
  },

  requestReturn(payload: {
    orderNumber: string;
    itemName: string;
    type: "Return" | "Exchange";
    reason: string;
    exchangeSize?: GarmentSize;
  }) {
    return apiRequestWithAdapter<ReturnRequestRecord>(
      `/orders/${encodeURIComponent(payload.orderNumber)}/returns`,
      { method: "POST", body: payload },
      () => ({
        id: `RET-${Math.floor(1000 + Math.random() * 9000)}`,
        orderNumber: payload.orderNumber,
        itemName: payload.itemName,
        type: payload.type,
        reason: payload.reason,
        exchangeSize: payload.exchangeSize,
        status: "Requested",
        createdAt: new Date().toISOString().slice(0, 10),
      }),
    );
  },
};
