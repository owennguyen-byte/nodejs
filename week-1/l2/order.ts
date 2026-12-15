export interface Order {
  id: number;
  code: string;
  customerId: number;
  customerName: string;
  createdBy: number;
  status: OrderStatus;
  lines: OrderLine[];
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
  fulfilledAt: string | null;
  cancelledAt: string | null;
}

type OrderStatus = (typeof ORDER_STATUSES)[number];

interface OrderLine {
  lineNo: number;
  productId: number;
  sku: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

const ORDER_STATUSES = [
  "DRAFT",
  "PENDING_PAYMENT",
  "PAID",
  "FULFILLED",
  "CANCELLED",
] as const;
