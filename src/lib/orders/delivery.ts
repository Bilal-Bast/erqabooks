import "server-only";

/**
 * Delivery provider abstraction.
 *
 * Today orders are handled manually by the store (ManualProvider).
 * To integrate a delivery company later:
 *   1. Create a class implementing DeliveryProvider (e.g. `src/lib/orders/providers/acme.ts`)
 *      that calls the company's API in createShipment / getStatus / cancel.
 *   2. Return it from getDeliveryProvider() (e.g. based on process.env.DELIVERY_PROVIDER).
 *   3. If the company sends status webhooks, handle them in
 *      `src/app/api/delivery/webhook/route.ts` and update Order.deliveryStatus.
 */

export type ShipmentRequest = {
  orderNumber: number;
  customerName: string;
  customerPhone: string;
  country: "LB" | "SY";
  city: string;
  street: string;
  notes?: string | null;
  codAmountCents: number; // amount the courier should collect (0 if prepaid)
  itemCount: number;
};

export type ShipmentResult = { provider: string; externalId: string | null; status: string };

export interface DeliveryProvider {
  readonly name: string;
  createShipment(req: ShipmentRequest): Promise<ShipmentResult>;
  getStatus(externalId: string): Promise<string>;
  cancel(externalId: string): Promise<void>;
}

class ManualProvider implements DeliveryProvider {
  readonly name = "manual";
  async createShipment(): Promise<ShipmentResult> {
    return { provider: this.name, externalId: null, status: "handled_by_store" };
  }
  async getStatus() {
    return "handled_by_store";
  }
  async cancel() {}
}

export function getDeliveryProvider(): DeliveryProvider {
  switch (process.env.DELIVERY_PROVIDER) {
    // case "acme": return new AcmeProvider(process.env.ACME_API_KEY!)
    default:
      return new ManualProvider();
  }
}
