import type { OrderStatus } from "./orderStatus";

export type AdminRole = "owner" | "staff";

export type Order = {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  notes: string | null;
  paymentMethod: "mercadopago" | "transferencia" | "efectivo";
  status: OrderStatus;
  total: number;
  shippingCost: number;
  isBox: boolean;
  boxSizeName: string | null;
  giftRecipientName: string | null;
  giftMessage: string | null;
  createdAt: string;
  updatedAt: string;
};

export type OrderItem = {
  id: string;
  productName: string;
  unitPrice: number;
  unitCost: number;
  quantity: number;
  variantName: string | null;
};

export type OrderWithItems = {
  order: Order;
  items: OrderItem[];
};
