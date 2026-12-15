import type { Order } from "./order.js";

export class OrderTotalCalculator {
  calculate(order: Order): number {
    const subTotal = order.lines.reduce(
      (sum, line) => sum + line.quantity * line.unitPrice,
      0,
    );

    const discountAmount = Math.floor(
      (subTotal * order.discountPercent + 50) / 100,
    );

    const taxAmount = Math.floor(
      ((subTotal - discountAmount) * order.taxPercent + 50) / 100,
    );
    const result = subTotal - discountAmount + taxAmount;
    return result;
  }
}
