export type SupportedCourier = "TCS" | "Leopards" | "Trax" | "M&P" | "Rider" | "Self-Delivery";

export interface CourierDispatchInput {
  orderNumber: string;
  recipientName: string;
  recipientPhone: string;
  city: string;
  address: string;
  codAmount: number;
  weightGrams?: number;
}

export interface CourierDispatchResult {
  courierName: string;
  trackingNumber: string;
  trackingUrl?: string;
}

export interface CourierAdapter {
  name: SupportedCourier;
  getTrackingUrl(trackingNumber: string): string | null;
  createShipment?(input: CourierDispatchInput): Promise<CourierDispatchResult>;
}

const courierAdapters: Record<string, CourierAdapter> = {
  TCS: {
    name: "TCS",
    getTrackingUrl: (trackingNumber) =>
      `https://www.tcsexpress.com/track/${encodeURIComponent(trackingNumber)}`,
  },
  Leopards: {
    name: "Leopards",
    getTrackingUrl: (trackingNumber) =>
      `https://www.leopardscourier.com/leopards-tracking?cn=${encodeURIComponent(trackingNumber)}`,
  },
  Trax: {
    name: "Trax",
    getTrackingUrl: (trackingNumber) =>
      `https://sonic.pk/tracking?tracking_number=${encodeURIComponent(trackingNumber)}`,
  },
  "M&P": {
    name: "M&P",
    getTrackingUrl: (trackingNumber) =>
      `https://www.mulphilog.com/track/${encodeURIComponent(trackingNumber)}`,
  },
  Rider: {
    name: "Rider",
    getTrackingUrl: () => null,
  },
  "Self-Delivery": {
    name: "Self-Delivery",
    getTrackingUrl: () => null,
  },
};

export const COURIER_LIST: SupportedCourier[] = [
  "TCS",
  "Leopards",
  "Trax",
  "M&P",
  "Rider",
  "Self-Delivery",
];

export function getCourierTrackingUrl(
  courierName?: string | null,
  trackingNumber?: string | null
): string | null {
  if (!courierName || !trackingNumber) return null;
  const adapter = courierAdapters[courierName];
  return adapter ? adapter.getTrackingUrl(trackingNumber) : null;
}
