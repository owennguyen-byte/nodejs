import { OrderTotalCalculator } from "./order-total-calculator.js";
import { IOrderRepository } from "./order.repository.js";

const ORDER_STATUSES = [
  "DRAFT",
  "PENDING_PAYMENT",
  "PAID",
  "FULFILLED",
  "CANCELLED",
] as const;

interface StatusSummary {
  orders: number;
  total: number;
}

interface DailyRevenue {
  orders: number;
  revenue: number;
}

type OrderStatus = (typeof ORDER_STATUSES)[number];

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

export interface ReportFilter {
  status?: OrderStatus;
  from?: string;
  to?: string;
}

export function filterOrders(orders: Order[], filter: ReportFilter): Order[] {
  return orders.filter((order) => {
    const orderDate = order.createdAt.slice(0, 10);
    return (
      (!filter.status || order.status === filter.status) &&
      (!filter.from || orderDate >= filter.from) &&
      (!filter.to || orderDate <= filter.to)
    );
  });
}

export class OrderReportService {
  constructor(
    private readonly repository: IOrderRepository,
    private readonly calculator: OrderTotalCalculator,
  ) {}
  async generate(filter: ReportFilter) {
    const orders = await this.repository.findAll();
    const filtered = filterOrders(orders, filter);
    return filtered.map((order) => {
      const total = this.calculator.calculate(order);
      return { ...order, total };
    });
  }
}
