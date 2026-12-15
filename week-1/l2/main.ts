// L1: Đọc orders.json, lọc theo tham số CLI, tính và in báo cáo.
import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import {
  OrderReportService,
  type ReportFilter,
} from "./order-report.service.js";
import { JsonOrderRepository } from "./order.repository.js";
import { OrderTotalCalculator } from "./order-total-calculator.js";
import { InMemoryOrderRepository } from "./order.repository.js";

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
async function loadOrders(path: string): Promise<Order[]> {
  const text = await readFile(path, "utf8");
  const data = JSON.parse(text);
  return data as Order[];
}

function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export function parseFilter(argv: string[]): ReportFilter {
  const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
  const { values } = parseArgs({
    args: argv,
    options: {
      status: { type: "string" },
      from: { type: "string" },
      to: { type: "string" },
    },
  });

  if (
    values.from !== undefined &&
    values.to !== undefined &&
    values.from > values.to
  ) {
    throw new Error(
      `from (${values.from}) must be before or equal to (${values.to})`,
    );
  }
  if (values.from !== undefined && !DATE_PATTERN.test(values.from)) {
    throw new Error(`invalid from ${values.from}, from must be yyyy-mm-dd`);
  }
  if (values.to !== undefined && !DATE_PATTERN.test(values.to)) {
    throw new Error(`invalid to ${values.to}, to must be yyyy-mm-dd`);
  }

  if (values.status !== undefined && !isOrderStatus(values.status)) {
    throw new Error(
      `Invalid status "${values.status}". Expected one of: ${ORDER_STATUSES.join(", ")}`,
    );
  }
  return {
    status: values.status,
    from: values.from,
    to: values.to,
  };
}

function summarizeByStatus(orders: Order[]): Record<string, StatusSummary> {
  const summary: Record<string, StatusSummary> = {};

  for (const order of orders) {
    const current = summary[order.status] ?? { orders: 0, total: 0 };
    summary[order.status] = {
      orders: current.orders + 1,
      total: current.total + order.total,
    };
  }

  return summary;
}

function revenueByDay(orders: Order[]): Record<string, DailyRevenue> {
  const summary: Record<string, DailyRevenue> = {};
  for (const order of orders) {
    if (order.status !== "PAID" && order.status !== "FULFILLED") continue;
    const day = order.createdAt.slice(0, 10);
    const current = summary[day] ?? { orders: 0, revenue: 0 };
    summary[day] = {
      orders: current.orders + 1,
      revenue: current.revenue + order.total,
    };
  }
  return summary;
}

function formatVnd(amount: number): string {
  return amount.toLocaleString("vi-VN");
}

function printReport(filter: ReportFilter, orders: Order[]): void {
  const byStatus = summarizeByStatus(orders);
  const byDay = revenueByDay(orders);

  console.log("=== ORDER REPORT ===");
  console.log(
    `Filter: status=${filter.status ?? "ALL"}, from=${filter.from ?? "ALL"}, to=${filter.to ?? "ALL"}`,
  );
  console.log(`Matched orders: ${orders.length}`);

  console.log("\n--- By status ---");
  console.table(
    Object.fromEntries(
      Object.entries(byStatus).map(([status, s]) => [
        status,
        { orders: s.orders, total: formatVnd(s.total) },
      ]),
    ),
  );

  console.log("\n--- Revenue by day (PAID + FULFILLED) ---");
  const days = Object.entries(byDay).sort(([a], [b]) => a.localeCompare(b));
  if (days.length === 0) {
    console.log("No revenue in this range");
  } else {
    console.table(
      Object.fromEntries(
        days.map(([day, d]) => [
          day,
          { orders: d.orders, revenue: formatVnd(d.revenue) },
        ]),
      ),
    );
  }

  const totalRevenue = days.reduce((sum, [, d]) => sum + d.revenue, 0);
  const revenueOrders = days.reduce((sum, [, d]) => sum + d.orders, 0);
  console.log(
    `\nTotal revenue: ${formatVnd(totalRevenue)} VND (${revenueOrders} orders)`,
  );
}

try {
  const filter = parseFilter(process.argv.slice(2));
  const orders = await new JsonOrderRepository("data/orders.json").findAll();
  const repository = new InMemoryOrderRepository(orders);
  const service = new OrderReportService(
    repository,
    new OrderTotalCalculator(),
  );
  const filtered = await service.generate(filter);
  printReport(filter, filtered);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
