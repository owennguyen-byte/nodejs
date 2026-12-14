// L1: Đọc orders.json, lọc theo tham số CLI, tính và in báo cáo.
import { readFile } from "node:fs/promises";
type OrderStatus =
  | "DRAFT"
  | "PENDING_PAYMENT"
  | "PAID"
  | "FULFILLED"
  | "CANCELLED";

interface Order {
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

interface OrderLine {
  lineNo: number;
  productId: number;
  sku: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}
async function loadOrders(path: string): Promise<Order[]> {
  const text = await readFile(path, "utf8");
  const data = JSON.parse(text);
  return data as Order[];
}

const orders = await loadOrders("data/orders.json");
console.log(orders);
console.log(`Total orders: ${orders.length}`);
